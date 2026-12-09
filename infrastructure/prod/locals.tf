locals {
  www_host    = "www.${var.domain_name}"
  aliases     = [var.domain_name, local.www_host]
  name        = replace(var.domain_name, ".", "-")
  bucket_name = "${local.name}-site-${var.account_id}"

  tags = {
    Project     = "personal-site"
    Environment = var.environment
    ManagedBy   = "terraform"
    Repo        = "personal-site-ui"
  }
}
