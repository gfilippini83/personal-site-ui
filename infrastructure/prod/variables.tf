variable "account_id" {
  description = "AWS account this root may run against."
  type        = string

  validation {
    condition     = length(regexall("^[0-9]{12}$", var.account_id)) > 0
    error_message = "account_id must be a 12-digit AWS account ID."
  }
}

variable "region" {
  description = "Region for all resources. us-east-1 is required for the CloudFront certificate."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = var.region == "us-east-1"
    error_message = "This root keeps everything in us-east-1 so the ACM cert works with CloudFront."
  }
}

variable "environment" {
  description = "Environment name, used for tags."
  type        = string
}

variable "domain_name" {
  description = "Apex domain for the site."
  type        = string
}

variable "price_class" {
  description = "CloudFront price class."
  type        = string
  default     = "PriceClass_100"
}

variable "manage_registered_domain_ns" {
  description = "Manage the domain registration's name servers (registration must be in this account)."
  type        = bool
  default     = false
}

variable "mx_records" {
  description = "Apex MX records (\"<priority> <host>\"). Empty = null MX, the domain accepts no mail."
  type        = list(string)
  default     = []
}

variable "spf_includes" {
  description = "Domains included in the apex SPF record. Empty = \"v=spf1 -all\"."
  type        = list(string)
  default     = []
}

variable "dmarc_policy" {
  description = "DMARC policy: none, quarantine or reject."
  type        = string
  default     = "reject"
}

variable "enable_ses" {
  description = "Verify the domain in SES for sending (DKIM + custom MAIL FROM records)."
  type        = bool
  default     = false
}

variable "enable_github_oidc" {
  description = "Create the GitHub Actions OIDC provider and the plan/apply/deploy roles."
  type        = bool
  default     = false
}

variable "create_github_oidc_provider" {
  description = "Create the account-wide GitHub OIDC provider (false = it already exists)."
  type        = bool
  default     = true
}

variable "github_repo" {
  description = "owner/name of the repository whose workflows may assume the roles."
  type        = string
  default     = ""

  validation {
    condition     = var.github_repo == "" || length(regexall("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.github_repo)) > 0
    error_message = "github_repo must look like owner/name."
  }
}

variable "github_owner_id" {
  description = "Numeric ID of the repo owner (GET /repos/{owner}/{repo} -> owner.id). Part of the OIDC sub for repos created after 2026-07-15."
  type        = string
  default     = ""

  validation {
    condition     = var.github_owner_id == "" || length(regexall("^[0-9]+$", var.github_owner_id)) > 0
    error_message = "github_owner_id must be numeric."
  }
}

variable "github_repository_id" {
  description = "Numeric ID of the repo (GET /repos/{owner}/{repo} -> id). Part of the OIDC sub for repos created after 2026-07-15."
  type        = string
  default     = ""

  validation {
    condition     = var.github_repository_id == "" || length(regexall("^[0-9]+$", var.github_repository_id)) > 0
    error_message = "github_repository_id must be numeric."
  }
}

variable "github_deploy_environment" {
  description = "GitHub environment used by the site deploy job."
  type        = string
  default     = "prod"
}

variable "github_infra_environment" {
  description = "GitHub environment used by the terraform apply job."
  type        = string
  default     = "prod-infra"
}

variable "state_bucket" {
  description = "Terraform state bucket (must match backend.tf)."
  type        = string
}

variable "state_key" {
  description = "Terraform state key (must match backend.tf)."
  type        = string
  default     = "prod/terraform.tfstate"
}

variable "budget_limit_usd" {
  description = "Monthly cost budget in USD."
  type        = number
  default     = 5
}

variable "budget_alert_emails" {
  description = "Budget alert recipients. Set in secrets.auto.tfvars (gitignored) locally and the BUDGET_ALERT_EMAILS repo variable in CI. Empty = no budget."
  type        = list(string)
  default     = []
}
