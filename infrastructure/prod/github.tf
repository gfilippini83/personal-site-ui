# GitHub Actions access via OIDC (no long-lived keys).
#
# | Role            | Who can assume it (OIDC sub)                       | Permissions                                   |
# |-----------------|-----------------------------------------------------|-----------------------------------------------|
# | terraform-plan  | branch pushes + PR events (<sub prefix>:ref:refs/heads/*, :pull_request) | ReadOnlyAccess + write the state lock file    |
# | terraform-apply | jobs in the `prod-infra` GitHub environment         | AdministratorAccess                           |
# | site-deploy     | jobs in the `prod` GitHub environment               | site bucket, release KVS, invalidations only  |
#
# <sub prefix> is repo:<owner>@<owner_id>/<repo>@<repo_id> (GitHub's immutable
# subject format, default for repos created after 2026-07-15).
#
# The first apply has to run locally: these roles don't exist until it does.

locals {
  github_name_prefix = "${local.name}-github"
  github_owner       = split("/", var.github_repo)[0]
  github_name        = try(split("/", var.github_repo)[1], "")
  # Immutable (ID-based) subject when IDs are set, classic name-based otherwise.
  github_sub_prefix = (var.github_owner_id != "" && var.github_repository_id != ""
    ? "repo:${local.github_owner}@${var.github_owner_id}/${local.github_name}@${var.github_repository_id}"
    : "repo:${var.github_repo}"
  )
  state_bucket_arn = "arn:aws:s3:::${var.state_bucket}"
}

module "github_oidc" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/github-oidc-provider?ref=v1.0.0"
  count  = var.enable_github_oidc ? 1 : 0

  create = var.create_github_oidc_provider
}

# ---- terraform plan ---------------------------------------------------------

data "aws_iam_policy_document" "terraform_plan" {
  # With use_lockfile = true, plan takes a lock by writing <key>.tflock.
  statement {
    sid       = "StateLock"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${local.state_bucket_arn}/${var.state_key}.tflock"]
  }
}

module "github_terraform_plan" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/github-oidc-role?ref=v1.0.0"
  count  = var.enable_github_oidc ? 1 : 0

  role_name         = "${local.github_name_prefix}-terraform-plan"
  description       = "GitHub Actions: terraform plan (read-only)"
  oidc_provider_arn = module.github_oidc[0].arn
  subjects = [
    "${local.github_sub_prefix}:ref:refs/heads/*", # branch pushes
    "${local.github_sub_prefix}:pull_request",     # PR opened/reopened (same-repo only)
  ]
  managed_policy_arns = ["arn:aws:iam::aws:policy/ReadOnlyAccess"]
  inline_policies     = { "terraform-state-lock" = data.aws_iam_policy_document.terraform_plan.json }
}

# ---- terraform apply --------------------------------------------------------

module "github_terraform_apply" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/github-oidc-role?ref=v1.0.0"
  count  = var.enable_github_oidc ? 1 : 0

  role_name           = "${local.github_name_prefix}-terraform-apply"
  description         = "GitHub Actions: terraform apply (${var.github_infra_environment} environment only)"
  oidc_provider_arn   = module.github_oidc[0].arn
  subjects            = ["${local.github_sub_prefix}:environment:${var.github_infra_environment}"]
  managed_policy_arns = ["arn:aws:iam::aws:policy/AdministratorAccess"]
}

# ---- site deploy ------------------------------------------------------------

data "aws_iam_policy_document" "site_deploy" {
  statement {
    sid       = "ListSiteBucket"
    actions   = ["s3:ListBucket"]
    resources = [module.site_bucket.bucket_arn]
  }

  statement {
    sid       = "WriteReleases"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"]
    resources = ["${module.site_bucket.bucket_arn}/*"]
  }

  statement {
    sid = "ReleasePointer"
    actions = [
      "cloudfront:DescribeKeyValueStore",
      "cloudfront-keyvaluestore:DescribeKeyValueStore",
      "cloudfront-keyvaluestore:GetKey",
      "cloudfront-keyvaluestore:PutKey",
    ]
    resources = [module.cdn.kvs_arn]
  }

  statement {
    sid       = "Invalidate"
    actions   = ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"]
    resources = [module.cdn.distribution_arn]
  }

  # Used to look the distribution up by alias; List* can't be scoped to a resource.
  statement {
    sid       = "FindDistribution"
    actions   = ["cloudfront:ListDistributions"]
    resources = ["*"]
  }
}

module "github_site_deploy" {
  source = "git::https://github.com/gfilippini83/terraform-modules.git//modules/github-oidc-role?ref=v1.0.0"
  count  = var.enable_github_oidc ? 1 : 0

  role_name         = "${local.github_name_prefix}-site-deploy"
  description       = "GitHub Actions: publish site releases (${var.github_deploy_environment} environment only)"
  oidc_provider_arn = module.github_oidc[0].arn
  subjects          = ["${local.github_sub_prefix}:environment:${var.github_deploy_environment}"]
  inline_policies   = { "site-deploy" = data.aws_iam_policy_document.site_deploy.json }
}
