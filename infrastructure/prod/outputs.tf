output "name_servers" {
  description = "Name servers of the prod hosted zone."
  value       = module.dns.name_servers
}

output "bucket_name" {
  description = "Site bucket (deploy target)."
  value       = module.site_bucket.bucket_id
}

output "distribution_id" {
  description = "CloudFront distribution ID (for invalidations)."
  value       = module.cdn.distribution_id
}

output "distribution_domain_name" {
  description = "CloudFront hostname."
  value       = module.cdn.distribution_domain_name
}

output "site_url" {
  description = "Public URL."
  value       = "https://${var.domain_name}"
}

output "release_kvs_arn" {
  description = "KeyValueStore holding the active release pointer."
  value       = module.cdn.kvs_arn
}

output "github_role_arns" {
  description = "Roles for GitHub Actions (null when enable_github_oidc = false)."
  value = var.enable_github_oidc ? {
    terraform_plan  = module.github_terraform_plan[0].arn
    terraform_apply = module.github_terraform_apply[0].arn
    site_deploy     = module.github_site_deploy[0].arn
  } : null
}

output "ses_smtp_endpoint" {
  description = "SES SMTP host for Gmail \"Send mail as\" (port 587, TLS). Null when enable_ses = false."
  value       = var.enable_ses ? module.ses[0].smtp_endpoint : null
}
