variable "name" {
  description = "Budget name."
  type        = string
}

variable "limit_usd" {
  description = "Monthly cost limit in USD."
  type        = number
  default     = 5
}

variable "alert_emails" {
  description = "Addresses notified at 80% actual and 100% forecasted spend."
  type        = list(string)

  validation {
    condition     = length(var.alert_emails) > 0
    error_message = "Provide at least one alert email."
  }
}

variable "tags" {
  description = "Tags applied to the budget."
  type        = map(string)
  default     = {}
}
