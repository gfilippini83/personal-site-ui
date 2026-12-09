variable "domain_name" {
  description = "Primary domain on the certificate."
  type        = string
}

variable "subject_alternative_names" {
  description = "Additional names on the certificate."
  type        = list(string)
  default     = []
}

variable "zone_id" {
  description = "Route 53 zone that holds the DNS validation records. Must be publicly delegated for validation to finish."
  type        = string
}

variable "tags" {
  description = "Tags applied to the certificate."
  type        = map(string)
  default     = {}
}
