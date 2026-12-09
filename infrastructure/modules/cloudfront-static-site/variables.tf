variable "name" {
  description = "Short name used for the OAC, function and comment (letters, digits, hyphens)."
  type        = string
}

variable "aliases" {
  description = "Hostnames served by the distribution. Each gets A and AAAA alias records."
  type        = list(string)
}

variable "canonical_host" {
  description = "Host every other alias is 301-redirected to."
  type        = string

  validation {
    condition     = length(regexall("^[a-z0-9.-]+$", var.canonical_host)) > 0
    error_message = "canonical_host must be a bare lowercase hostname."
  }
}

variable "certificate_arn" {
  description = "Validated ACM certificate in us-east-1 covering every alias."
  type        = string
}

variable "bucket_id" {
  description = "Origin bucket name."
  type        = string
}

variable "bucket_arn" {
  description = "Origin bucket ARN."
  type        = string
}

variable "bucket_regional_domain_name" {
  description = "Origin bucket regional domain name."
  type        = string
}

variable "zone_id" {
  description = "Route 53 zone for the alias records."
  type        = string
}

variable "price_class" {
  description = "CloudFront price class."
  type        = string
  default     = "PriceClass_100"
}

variable "not_found_path" {
  description = "Object served (with status 404) for missing paths."
  type        = string
  default     = "/404.html"
}

variable "tags" {
  description = "Tags applied to the distribution."
  type        = map(string)
  default     = {}
}

variable "release_key" {
  description = "KeyValueStore key holding the active release ID."
  type        = string
  default     = "active_release"
}

variable "release_prefix" {
  description = "Bucket prefix under which each release is uploaded (releases/<id>/...)."
  type        = string
  default     = "releases"
}
