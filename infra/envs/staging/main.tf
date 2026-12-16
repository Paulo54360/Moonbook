terraform {
  required_version = ">= 1.9"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = "~> 4.0" }
    random  = { source = "hashicorp/random", version = "~> 3.6" }
  }
  # État distant verrouillé (bail sur blob), authentification Entra via OIDC en CI.
  backend "azurerm" {
    key              = "staging.tfstate"
    use_azuread_auth = true
    use_oidc         = true
  }
}

provider "azurerm" {
  features {
    key_vault {
      purge_soft_delete_on_destroy = false
    }
    resource_group {
      prevent_deletion_if_contains_resources = true
    }
  }
  storage_use_azuread             = true
  use_oidc                        = true
  resource_provider_registrations = "none"
}

variable "registry_name" {
  type = string
}

variable "initial_image_tag" {
  type = string
}

variable "alert_email" {
  type = string
}

variable "web_origins" {
  type = list(string)
}

variable "oidc_issuer" {
  description = "Sortie « issuer » de infra/identity pour cet environnement."
  type        = string
}

variable "oidc_audience" {
  description = "Sortie « audience » de infra/identity pour cet environnement."
  type        = string
}

module "platform" {
  source                     = "../../modules/platform"
  environment                = "staging"
  address_space              = "10.20.0.0/16"
  postgres_sku               = "B_Standard_B2s"
  postgres_backup_days       = 7
  postgres_high_availability = false
  postgres_geo_backup        = false
  api_min_replicas           = 0
  registry_name              = var.registry_name
  initial_image_tag          = var.initial_image_tag
  web_origins                = var.web_origins
  oidc_issuer                = var.oidc_issuer
  oidc_audience              = var.oidc_audience
  alert_email                = var.alert_email
}

output "platform" {
  value = module.platform
}
