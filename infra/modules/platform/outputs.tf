output "resource_group" {
  value = data.azurerm_resource_group.main.name
}

output "api_app" {
  value = azurerm_container_app.server["api"].name
}

output "collab_app" {
  value = azurerm_container_app.server["collab"].name
}

output "api_url" {
  value = "https://${azurerm_container_app.server["api"].ingress[0].fqdn}"
}

output "collab_url" {
  value = "wss://${azurerm_container_app.server["collab"].ingress[0].fqdn}"
}

output "migrate_job" {
  value = azurerm_container_app_job.migrate.name
}

output "postgres_server" {
  value = azurerm_postgresql_flexible_server.main.name
}

output "static_web_app" {
  value = azurerm_static_web_app.web.name
}

output "web_url" {
  value = "https://${azurerm_static_web_app.web.default_host_name}"
}
