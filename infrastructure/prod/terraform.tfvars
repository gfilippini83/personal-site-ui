# Production values. Auto-loaded by Terraform. No secrets in this file:
# put budget_alert_emails in secrets.auto.tfvars (gitignored).

account_id  = "720181230008"
region      = "us-east-1"
environment = "prod"
domain_name = "fairwayfishfusion.com"
price_class = "PriceClass_100"

# Option A: the registration has been transferred into this account.
manage_registered_domain_ns = true
email_hardening             = true

# GitHub Actions OIDC roles (plan / apply / deploy). See .github/workflows/.
enable_github_oidc          = true
create_github_oidc_provider = true
github_repo                 = "gfilippini83/personal-site-ui"
github_deploy_environment   = "prod"
github_infra_environment    = "prod-infra"

state_bucket = "fff-tfstate-720181230008"

budget_limit_usd = 5
