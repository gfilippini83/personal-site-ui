output "arn" {
  description = "OIDC provider ARN, for role trust policies."
  value       = var.create ? aws_iam_openid_connect_provider.github[0].arn : data.aws_iam_openid_connect_provider.github[0].arn
}
