module "dns" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/route53-zone?ref=v1.0.0"

  domain_name                 = var.domain_name
  manage_registered_domain_ns = var.manage_registered_domain_ns
  mx_records                  = var.mx_records
  spf_includes                = var.spf_includes
  dmarc_policy                = var.dmarc_policy
}

module "ses" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/ses-domain-identity?ref=v1.0.0"
  count  = var.enable_ses ? 1 : 0

  domain_name = var.domain_name
  zone_id     = module.dns.zone_id
}

module "certificate" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/acm-certificate?ref=v1.0.0"

  domain_name               = var.domain_name
  subject_alternative_names = [local.www_host]
  zone_id                   = module.dns.zone_id
}

module "site_bucket" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/s3-static-bucket?ref=v1.0.0"

  bucket_name = local.bucket_name
}

module "cdn" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/cloudfront-static-site?ref=v1.0.0"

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
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/budget-alert?ref=v1.0.0"
  count  = length(var.budget_alert_emails) > 0 ? 1 : 0

  name         = "${local.name}-monthly"
  limit_usd    = var.budget_limit_usd
  alert_emails = var.budget_alert_emails
}
