# --- Container Apps : API sans état, serveur Yjs, tâche de migration (AD-7) ---

resource "azurerm_container_app_environment" "main" {
  name                       = "cae-${local.name}"
  location                   = data.azurerm_resource_group.main.location
  resource_group_name        = data.azurerm_resource_group.main.name
  log_analytics_workspace_id = azurerm_log_analytics_workspace.main.id
  infrastructure_subnet_id   = azurerm_subnet.apps.id
  zone_redundancy_enabled    = local.is_prod
  tags                       = local.tags

  workload_profile {
    name                  = "Consumption"
    workload_profile_type = "Consumption"
  }
}

locals {
  server_env = {
    NODE_ENV            = "production"
    PG_ENTRA_AUTH       = "true"
    PGHOST              = azurerm_postgresql_flexible_server.main.fqdn
    PGDATABASE          = azurerm_postgresql_flexible_server_database.main.name
    PGUSER              = azurerm_user_assigned_identity.app.name
    AZURE_CLIENT_ID     = azurerm_user_assigned_identity.app.client_id
    OIDC_ISSUER         = var.oidc_issuer
    OIDC_AUDIENCE       = var.oidc_audience
    CORS_ORIGINS        = join(",", var.web_origins)
    STORAGE_ACCOUNT_URL = azurerm_storage_account.assets.primary_blob_endpoint
    STORAGE_CONTAINER   = azurerm_storage_container.assets.name
  }
  images = { for name in ["api", "collab", "migrate"] : name => "${data.azurerm_container_registry.shared.login_server}/moonbook-${name}:${var.initial_image_tag}" }
  servers = {
    api = { port = 8080, min = var.api_min_replicas, max = var.api_max_replicas, probe = "/health" }
    # Hocuspocus garde les documents en mémoire : une seule réplique tant qu'aucun bus inter-instances n'est en place.
    collab = { port = 8081, min = local.is_prod ? 1 : 0, max = 1, probe = "/" }
  }
}

resource "azurerm_container_app" "server" {
  for_each                     = local.servers
  name                         = "ca-${local.name}-${each.key}"
  container_app_environment_id = azurerm_container_app_environment.main.id
  resource_group_name          = data.azurerm_resource_group.main.name
  revision_mode                = "Multiple"
  workload_profile_name        = "Consumption"
  tags                         = local.tags

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  registry {
    server   = data.azurerm_container_registry.shared.login_server
    identity = azurerm_user_assigned_identity.app.id
  }

  secret {
    name                = "appinsights"
    key_vault_secret_id = azurerm_key_vault_secret.appinsights.versionless_id
    identity            = azurerm_user_assigned_identity.app.id
  }

  ingress {
    external_enabled = true
    target_port      = each.value.port
    transport        = "auto"
    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  template {
    min_replicas = each.value.min
    max_replicas = each.value.max

    container {
      name   = each.key
      image  = local.images[each.key]
      cpu    = 0.5
      memory = "1Gi"

      dynamic "env" {
        for_each = merge(local.server_env, { PORT = tostring(each.value.port) })
        content {
          name  = env.key
          value = env.value
        }
      }

      env {
        name        = "APPLICATIONINSIGHTS_CONNECTION_STRING"
        secret_name = "appinsights"
      }

      liveness_probe {
        transport = "HTTP"
        port      = each.value.port
        path      = each.value.probe
      }

      readiness_probe {
        transport = "HTTP"
        port      = each.value.port
        path      = each.value.probe
      }
    }

    http_scale_rule {
      name                = "http"
      concurrent_requests = "50"
    }
  }

  lifecycle {
    # L'image et le trafic sont pilotés par la CI (révision, vérification de santé, retour arrière).
    ignore_changes = [template[0].container[0].image, ingress[0].traffic_weight]
  }

  depends_on = [azurerm_role_assignment.app_acr, azurerm_role_assignment.app_secrets, azurerm_role_assignment.app_blob]
}

resource "azurerm_container_app_job" "migrate" {
  name                         = "caj-${local.name}-migrate"
  location                     = data.azurerm_resource_group.main.location
  resource_group_name          = data.azurerm_resource_group.main.name
  container_app_environment_id = azurerm_container_app_environment.main.id
  workload_profile_name        = "Consumption"
  replica_timeout_in_seconds   = 600
  replica_retry_limit          = 0
  tags                         = local.tags

  manual_trigger_config {
    parallelism              = 1
    replica_completion_count = 1
  }

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.migrate.id]
  }

  registry {
    server   = data.azurerm_container_registry.shared.login_server
    identity = azurerm_user_assigned_identity.migrate.id
  }

  template {
    container {
      name   = "migrate"
      image  = local.images.migrate
      cpu    = 0.25
      memory = "0.5Gi"

      dynamic "env" {
        for_each = merge(local.server_env, {
          PGUSER          = azurerm_user_assigned_identity.migrate.name
          AZURE_CLIENT_ID = azurerm_user_assigned_identity.migrate.client_id
          PG_APP_ROLE     = azurerm_user_assigned_identity.app.name
        })
        content {
          name  = env.key
          value = env.value
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [template[0].container[0].image]
  }

  depends_on = [azurerm_role_assignment.app_acr]
}

# --- Application web statique ---

resource "azurerm_static_web_app" "web" {
  name                = "swa-${local.name}"
  location            = "westeurope"
  resource_group_name = data.azurerm_resource_group.main.name
  sku_tier            = local.is_prod ? "Standard" : "Free"
  sku_size            = local.is_prod ? "Standard" : "Free"
  tags                = local.tags
}
