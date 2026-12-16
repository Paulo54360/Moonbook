# Amorçage, appliqué une seule fois à la main par un administrateur de la souscription (AD-12, AD-13) :
# état Terraform, registre d'images partagé, groupes de ressources, et identités GitHub OIDC séparées
# (lecture pour les PR, poussée d'images pour le build, déploiement limité à un environnement).
terraform {
  required_version = ">= 1.9"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = "~> 4.0" }
    azuread = { source = "hashicorp/azuread", version = "~> 3.0" }
    random  = { source = "hashicorp/random", version = "~> 3.6" }
  }
}

provider "azurerm" {
  features {}
  storage_use_azuread = true
}

provider "azuread" {}

variable "location" {
  type    = string
  default = "francecentral"
}

variable "github_repository" {
  description = "Dépôt GitHub au format propriétaire/nom."
  type        = string
}

locals {
  tags         = { application = "moonbook", environment = "shared", cost_center = "moonbook", managed_by = "terraform" }
  environments = toset(["dev", "staging", "prod"])
  github       = "https://token.actions.githubusercontent.com"
  # Rôles que l'identité de déploiement peut attribuer, et seulement ceux-là (condition ABAC).
  assignable_roles = {
    acr_pull              = "7f951dda-4ed3-4680-a7ca-43fe172d538d"
    key_vault_secrets     = "4633458b-17de-408a-b874-0445c86b69e6"
    key_vault_officer     = "b86a8fe4-44ce-4948-aee5-eccb2c155cd7"
    storage_blob_data     = "ba92f5b4-2d11-453d-a403-e96b0029c9fe"
    storage_blob_delegate = "db58b8e5-c6ad-4a2a-8342-4190687cbf4a"
  }
  role_guids = join(", ", values(local.assignable_roles))
  rbac_condition = join("\n", [
    "((!(ActionMatches{'Microsoft.Authorization/roleAssignments/write'}))",
    " OR (@Request[Microsoft.Authorization/roleAssignments:RoleDefinitionId] ForAnyOfAnyValues:GuidEquals {${local.role_guids}}))",
    "AND",
    "((!(ActionMatches{'Microsoft.Authorization/roleAssignments/delete'}))",
    " OR (@Resource[Microsoft.Authorization/roleAssignments:RoleDefinitionId] ForAnyOfAnyValues:GuidEquals {${local.role_guids}}))",
  ])
}

data "azurerm_subscription" "current" {}

resource "random_string" "suffix" {
  length  = 6
  upper   = false
  special = false
}

# --- État Terraform : versionné, sans clé partagée, verrouillé par bail ---

resource "azurerm_resource_group" "shared" {
  name     = "rg-moonbook-shared"
  location = var.location
  tags     = local.tags
}

resource "azurerm_storage_account" "state" {
  name                            = "stmoonbooktf${random_string.suffix.result}"
  resource_group_name             = azurerm_resource_group.shared.name
  location                        = azurerm_resource_group.shared.location
  account_tier                    = "Standard"
  account_replication_type        = "ZRS"
  min_tls_version                 = "TLS1_2"
  allow_nested_items_to_be_public = false
  shared_access_key_enabled       = false
  default_to_oauth_authentication = true
  tags                            = local.tags

  blob_properties {
    versioning_enabled = true
    delete_retention_policy {
      days = 30
    }
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "azurerm_storage_container" "state" {
  name                  = "tfstate"
  storage_account_id    = azurerm_storage_account.state.id
  container_access_type = "private"
}

# --- Registre partagé : une image construite une fois, promue de dev à prod sans reconstruction ---

resource "azurerm_container_registry" "shared" {
  name                = "acrmoonbook${random_string.suffix.result}"
  resource_group_name = azurerm_resource_group.shared.name
  location            = azurerm_resource_group.shared.location
  sku                 = "Standard"
  admin_enabled       = false
  tags                = local.tags
}

# Purge hebdomadaire : garde les 20 dernières images de chaque dépôt et tout ce qui a moins de 60 jours.
resource "azurerm_container_registry_task" "purge" {
  name                  = "purge-old-images"
  container_registry_id = azurerm_container_registry.shared.id
  platform {
    os = "Linux"
  }
  encoded_step {
    task_content = base64encode(<<-YAML
      version: v1.1.0
      steps:
        - cmd: acr purge --filter 'moonbook-.*:.*' --ago 60d --keep 20 --untagged
          disableWorkingDirectoryOverride: true
          timeout: 3600
    YAML
    )
  }
  timer_trigger {
    name     = "weekly"
    schedule = "0 3 * * 0"
  }
  tags = local.tags
}

resource "azurerm_resource_group" "environment" {
  for_each = local.environments
  name     = "rg-moonbook-${each.key}"
  location = var.location
  tags     = merge(local.tags, { environment = each.key })
}

# --- Identité « plan » (pull requests) : lecture seule, jamais d'écriture ---

resource "azuread_application" "plan" {
  display_name = "moonbook-github-plan"
}

resource "azuread_service_principal" "plan" {
  client_id = azuread_application.plan.client_id
}

resource "azuread_application_federated_identity_credential" "plan" {
  application_id = azuread_application.plan.id
  display_name   = "github-pull-request"
  audiences      = ["api://AzureADTokenExchange"]
  issuer         = local.github
  subject        = "repo:${var.github_repository}:pull_request"
}

resource "azurerm_role_assignment" "plan_reader" {
  for_each             = azurerm_resource_group.environment
  scope                = each.value.id
  role_definition_name = "Reader"
  principal_id         = azuread_service_principal.plan.object_id
}

resource "azurerm_role_assignment" "plan_secrets" {
  for_each             = azurerm_resource_group.environment
  scope                = each.value.id
  role_definition_name = "Key Vault Secrets User"
  principal_id         = azuread_service_principal.plan.object_id
}

resource "azurerm_role_assignment" "plan_state" {
  scope                = azurerm_storage_container.state.id
  role_definition_name = "Storage Blob Data Reader"
  principal_id         = azuread_service_principal.plan.object_id
}

# --- Identité « build » : pousse des images, rien d'autre ---

resource "azuread_application" "build" {
  display_name = "moonbook-github-build"
}

resource "azuread_service_principal" "build" {
  client_id = azuread_application.build.client_id
}

resource "azuread_application_federated_identity_credential" "build" {
  application_id = azuread_application.build.id
  display_name   = "github-build"
  audiences      = ["api://AzureADTokenExchange"]
  issuer         = local.github
  subject        = "repo:${var.github_repository}:environment:build"
}

resource "azurerm_role_assignment" "build_push" {
  scope                = azurerm_container_registry.shared.id
  role_definition_name = "AcrPush"
  principal_id         = azuread_service_principal.build.object_id
}

# --- Une identité de déploiement par environnement, limitée à son groupe de ressources ---

resource "azuread_application" "deploy" {
  for_each     = local.environments
  display_name = "moonbook-github-deploy-${each.key}"
}

resource "azuread_service_principal" "deploy" {
  for_each  = local.environments
  client_id = azuread_application.deploy[each.key].client_id
}

resource "azuread_application_federated_identity_credential" "deploy" {
  for_each       = local.environments
  application_id = azuread_application.deploy[each.key].id
  display_name   = "github-${each.key}"
  audiences      = ["api://AzureADTokenExchange"]
  issuer         = local.github
  subject        = "repo:${var.github_repository}:environment:${each.key}"
}

resource "azurerm_role_assignment" "deploy_contributor" {
  for_each             = local.environments
  scope                = azurerm_resource_group.environment[each.key].id
  role_definition_name = "Contributor"
  principal_id         = azuread_service_principal.deploy[each.key].object_id
}

resource "azurerm_role_assignment" "deploy_rbac" {
  for_each             = local.environments
  scope                = azurerm_resource_group.environment[each.key].id
  role_definition_name = "Role Based Access Control Administrator"
  principal_id         = azuread_service_principal.deploy[each.key].object_id
  condition_version    = "2.0"
  condition            = local.rbac_condition
}

resource "azurerm_role_assignment" "deploy_registry" {
  for_each             = local.environments
  scope                = azurerm_container_registry.shared.id
  role_definition_name = "Role Based Access Control Administrator"
  principal_id         = azuread_service_principal.deploy[each.key].object_id
  condition_version    = "2.0"
  condition            = local.rbac_condition
}

resource "azurerm_role_assignment" "deploy_state" {
  for_each             = local.environments
  scope                = azurerm_storage_container.state.id
  role_definition_name = "Storage Blob Data Contributor"
  principal_id         = azuread_service_principal.deploy[each.key].object_id
}

output "github_variables" {
  description = "Variables GitHub : AZURE_CLIENT_ID se règle par environnement (dev, staging, prod, build) ; le reste au niveau du dépôt."
  value = {
    repository = {
      AZURE_TENANT_ID       = data.azurerm_subscription.current.tenant_id
      AZURE_SUBSCRIPTION_ID = data.azurerm_subscription.current.subscription_id
      AZURE_PLAN_CLIENT_ID  = azuread_application.plan.client_id
      TF_STATE_RG           = azurerm_resource_group.shared.name
      TF_STATE_ACCOUNT      = azurerm_storage_account.state.name
      TF_STATE_CONTAINER    = azurerm_storage_container.state.name
      ACR_LOGIN_SERVER      = azurerm_container_registry.shared.login_server
    }
    environments = merge(
      { for env in local.environments : env => { AZURE_CLIENT_ID = azuread_application.deploy[env].client_id } },
      { build = { AZURE_CLIENT_ID = azuread_application.build.client_id } },
    )
  }
}
