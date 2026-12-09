module "dns" {
  source = "../modules/route53-zone"

  domain_name                 = var.domain_name
  manage_registered_domain_ns = var.manage_registered_domain_ns
  email_hardening             = var.email_hardening
}

module "certificate" {
  source = "../modules/acm-certificate"

  domain_name               = var.domain_name
  subject_alternative_names = [local.www_host]
  zone_id                   = module.dns.zone_id
}

module "site_bucket" {
  source = "../modules/s3-static-bucket"

  bucket_name = local.bucket_name
}

module "cdn" {
  source = "../modules/cloudfront-static-site"

  name                        = local.name
  aliases                     = local.aliases
  canonical_host              = var.domain_name
  certificate_arn             = module.certificate.certificate_arn
  bucket_id                   = module.site_bucket.bucket_id
  bucket_arn                  = module.site_bucket.bucket_arn
  bucket_regional_domain_name = module.site_bucket.bucket_regional_domain_name
  zone_id                     = module.dns.zone_id
  price_class                 = var.price_class
}

module "budget" {
  source = "../modules/budget-alert"
  count  = length(var.budget_alert_emails) > 0 ? 1 : 0

  name         = "${local.name}-monthly"
  limit_usd    = var.budget_limit_usd
  alert_emails = var.budget_alert_emails
}
