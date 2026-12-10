variable "domain_name" {
  description = "Domain to verify for sending, e.g. example.com."
  type        = string
}

variable "zone_id" {
  description = "Route 53 hosted zone for domain_name."
  type        = string
}

variable "mail_from_subdomain" {
  description = "Label of the custom MAIL FROM (bounce) subdomain."
  type        = string
  default     = "mail"
}

variable "tags" {
  description = "Tags applied to taggable resources."
  type        = map(string)
  default     = {}
}
