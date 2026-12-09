# Credentials come from the environment (AWS_PROFILE=fff-prod locally, OIDC in CI).
provider "aws" {
  region              = var.region
  allowed_account_ids = [var.account_id]

  default_tags {
    tags = local.tags
  }
}
