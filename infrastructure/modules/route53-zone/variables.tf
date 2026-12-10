variable "domain_name" {
  description = "Apex domain for the hosted zone, e.g. example.com."
  type        = string
}

variable "manage_registered_domain_ns" {
  description = "Point the Route 53 Domains registration (must be in this account) at this zone's name servers."
  type        = bool
  default     = false
}

variable "mx_records" {
  description = "Apex MX records as \"<priority> <host>\". Empty publishes a null MX (the domain accepts no mail)."
  type        = list(string)
  default     = []
}

variable "spf_includes" {
  description = "Domains to include in the apex SPF record (ending ~all). Empty publishes \"v=spf1 -all\" (nothing may send as the domain)."
  type        = list(string)
  default     = []
}

variable "dmarc_policy" {
  description = "DMARC policy for the domain and its subdomains. Use none while setting up mail, then tighten."
  type        = string
  default     = "reject"

  validation {
    condition     = contains(["none", "quarantine", "reject"], var.dmarc_policy)
    error_message = "dmarc_policy must be none, quarantine or reject."
  }
}

variable "dmarc_rua" {
  description = "Address that receives DMARC aggregate reports. Null = no reports."
  type        = string
  default     = null
}

variable "caa_issuers" {
  description = "CAs allowed to issue certificates for the domain. Defaults cover Amazon/ACM."
  type        = list(string)
  default     = ["amazon.com", "amazontrust.com", "awstrust.com", "amazonaws.com"]
}

variable "tags" {
  description = "Tags applied to taggable resources."
  type        = map(string)
  default     = {}
}
