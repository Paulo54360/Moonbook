# Applications Entra External ID (AD-8) : l'API expose une permission, l'app (SPA, PKCE) la demande.
# Appliqué à la main par un administrateur du locataire externe, un espace de travail par environnement
# (terraform workspace select dev|staging|prod) : la CI n'a aucun droit sur ce locataire.
terraform {
  required_version = ">= 1.9"
  required_providers {
    azuread = { source = "hashicorp/azuread", version = "~> 3.0" }
    random  = { source = "hashicorp/random", version = "~> 3.6" }
  }
  backend "azurerm" {
    key              = "identity.tfstate"
    use_azuread_auth = true
  }
}

provider "azuread" {
  tenant_id = var.tenant_id
}

variable "environment" {
  type = string
}

variable "tenant_id" {
  description = "Identifiant du locataire Entra External ID."
  type        = string
}

variable "redirect_uris" {
  description = "Adresses de retour de l'app web (…/auth/callback)."
  type        = list(string)
}

resource "random_uuid" "scope" {}

resource "azuread_application" "api" {
  display_name     = "Moonbook API (${var.environment})"
  sign_in_audience = "AzureADMyOrg"
  identifier_uris  = ["api://moonbook-${var.environment}"]

  api {
    requested_access_token_version = 2

    oauth2_permission_scope {
      id                         = random_uuid.scope.result
      value                      = "sync"
      type                       = "User"
      enabled                    = true
      admin_consent_display_name = "Synchroniser les livres"
      admin_consent_description  = "Permet à Moonbook de synchroniser les livres de l'auteur."
      user_consent_display_name  = "Synchroniser tes livres"
      user_consent_description   = "Permet à Moonbook de synchroniser tes livres entre tes appareils."
    }
  }
}

resource "azuread_service_principal" "api" {
  client_id = azuread_application.api.client_id
}

resource "azuread_application" "app" {
  display_name     = "Moonbook (${var.environment})"
  sign_in_audience = "AzureADMyOrg"

  single_page_application {
    redirect_uris = var.redirect_uris
  }

  required_resource_access {
    resource_app_id = azuread_application.api.client_id
    resource_access {
      id   = random_uuid.scope.result
      type = "Scope"
    }
  }

  optional_claims {
    id_token {
      name = "email"
    }
    access_token {
      name = "email"
    }
  }
}

resource "azuread_service_principal" "app" {
  client_id = azuread_application.app.client_id
}

output "client_id" {
  value = azuread_application.app.client_id
}

output "audience" {
  value = azuread_application.api.client_id
}

output "scope" {
  value = "api://moonbook-${var.environment}/sync"
}

output "issuer" {
  value = "https://${var.tenant_id}.ciamlogin.com/${var.tenant_id}/v2.0"
}
