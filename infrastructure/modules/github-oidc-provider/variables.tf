variable "create" {
  description = "Create the provider. Set false to look up an existing one (there can be only one per account)."
  type        = bool
  default     = true
}

variable "tags" {
  description = "Tags applied to the provider."
  type        = map(string)
  default     = {}
}
