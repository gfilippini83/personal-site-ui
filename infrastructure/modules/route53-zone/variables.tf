variable "domain_name" {
  description = "Apex domain for the hosted zone, e.g. example.com."
  type        = string
}

variable "manage_registered_domain_ns" {
  description = "Point the Route 53 Domains registration (must be in this account) at this zone's name servers."
  type        = bool
  default     = false
}

variable "email_hardening" {
  description = "Publish SPF -all, DMARC p=reject and a null MX. Only for domains that send and receive no email."
  type        = bool
  default     = true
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
