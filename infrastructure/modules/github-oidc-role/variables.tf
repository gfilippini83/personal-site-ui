variable "role_name" {
  description = "IAM role name."
  type        = string
}

variable "description" {
  description = "IAM role description."
  type        = string
  default     = ""
}

variable "oidc_provider_arn" {
  description = "GitHub OIDC provider ARN (from the github-oidc-provider module)."
  type        = string
}

variable "subjects" {
  description = <<-EOT
    Allowed GitHub OIDC `sub` claims (wildcards allowed), for example:
      repo:owner/name:ref:refs/heads/*                     classic format
      repo:owner@123/name@456:ref:refs/heads/*             immutable (ID-based) format
      repo:owner@123/name@456:environment:prod             jobs with `environment: prod`
    Note: a job that declares an environment always presents the environment form.
  EOT
  type        = list(string)

  validation {
    condition     = length(var.subjects) > 0 && alltrue([for s in var.subjects : startswith(s, "repo:")])
    error_message = "Provide at least one subject, each starting with \"repo:\"."
  }
}

variable "managed_policy_arns" {
  description = "AWS managed or customer managed policies to attach."
  type        = list(string)
  default     = []
}

variable "inline_policies" {
  description = "Inline policies as name => policy JSON. Keys must be known at plan time; values may not be."
  type        = map(string)
  default     = {}
}

variable "max_session_duration" {
  description = "Maximum session length in seconds."
  type        = number
  default     = 3600
}

variable "tags" {
  description = "Tags applied to the role."
  type        = map(string)
  default     = {}
}
