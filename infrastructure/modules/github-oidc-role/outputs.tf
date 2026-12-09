output "arn" {
  description = "Role ARN (role-to-assume in aws-actions/configure-aws-credentials)."
  value       = aws_iam_role.this.arn
}

output "name" {
  description = "Role name."
  value       = aws_iam_role.this.name
}
