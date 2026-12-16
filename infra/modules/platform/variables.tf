variable "environment" {
  description = "dev, staging ou prod."
  type        = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment doit valoir dev, staging ou prod."
  }
}

variable "registry_name" {
  description = "Nom du registre partagé créé par infra/bootstrap."
  type        = string
}

variable "cost_center" {
  description = "Étiquette de coût appliquée à toutes les ressources."
  type        = string
  default     = "moonbook"
}

variable "address_space" {
  description = "Plage du réseau virtuel (/16), distincte par environnement."
  type        = string
}

variable "postgres_sku" {
  type    = string
  default = "B_Standard_B1ms"
}

variable "postgres_storage_mb" {
  type    = number
  default = 32768
}

variable "postgres_backup_days" {
  type    = number
  default = 7
}

variable "postgres_high_availability" {
  type    = bool
  default = false
}

variable "postgres_geo_backup" {
  type    = bool
  default = false
}

variable "api_min_replicas" {
  type    = number
  default = 0
}

variable "api_max_replicas" {
  type    = number
  default = 3
}

variable "initial_image_tag" {
  description = "Image du premier déploiement (déjà poussée par le build) ; ensuite la CI pilote les révisions."
  type        = string
}

variable "web_origins" {
  description = "Origines autorisées (CORS) de l'application web."
  type        = list(string)
}

variable "oidc_issuer" {
  type = string
}

variable "oidc_audience" {
  type = string
}

variable "alert_email" {
  description = "Adresse qui reçoit les alertes."
  type        = string
}

variable "log_retention_days" {
  type    = number
  default = 30
}
