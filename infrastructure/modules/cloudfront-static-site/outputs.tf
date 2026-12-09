output "distribution_id" {
  description = "CloudFront distribution ID (for invalidations)."
  value       = aws_cloudfront_distribution.this.id
}

output "distribution_arn" {
  description = "CloudFront distribution ARN."
  value       = aws_cloudfront_distribution.this.arn
}

output "distribution_domain_name" {
  description = "The *.cloudfront.net hostname."
  value       = aws_cloudfront_distribution.this.domain_name
}

output "kvs_arn" {
  description = "KeyValueStore holding the active release pointer."
  value       = aws_cloudfront_key_value_store.releases.arn
}

output "kvs_name" {
  description = "KeyValueStore name."
  value       = aws_cloudfront_key_value_store.releases.name
}
