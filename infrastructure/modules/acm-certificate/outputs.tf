output "certificate_arn" {
  description = "ARN of the validated certificate (resolves only after validation succeeds)."
  value       = aws_acm_certificate_validation.this.certificate_arn
}
