output "identity_arn" {
  description = "ARN of the SES domain identity (scope ses:SendRawEmail to it)."
  value       = aws_sesv2_email_identity.this.arn
}

output "smtp_endpoint" {
  description = "SES SMTP host for this region (port 587, STARTTLS)."
  value       = "email-smtp.${data.aws_region.current.region}.amazonaws.com"
}
