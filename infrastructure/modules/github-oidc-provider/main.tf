# Account-wide trust for GitHub Actions OIDC tokens. AWS validates GitHub's
# certificate chain itself, so no thumbprint is required.
locals {
  url = "https://token.actions.githubusercontent.com"
}

resource "aws_iam_openid_connect_provider" "github" {
  count          = var.create ? 1 : 0
  url            = local.url
  client_id_list = ["sts.amazonaws.com"]
  tags           = var.tags
}

data "aws_iam_openid_connect_provider" "github" {
  count = var.create ? 0 : 1
  url   = local.url
}
