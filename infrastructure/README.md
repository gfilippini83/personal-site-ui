# Infrastructure

```
infrastructure/
└── prod/                     the only environment; values in terraform.tfvars
```

The modules live in [`gfilippini83/terraform-modules`](https://github.com/gfilippini83/terraform-modules)
and are pinned by tag (`?ref=v1.0.0`), so they can be shared with other sites:

| Module | Used for |
|---|---|
| `route53-zone` | zone, CAA, apex MX/SPF/DMARC, registration NS delegation |
| `ses-domain-identity` | SES domain identity, DKIM CNAMEs, custom MAIL FROM records |
| `acm-certificate` | DNS-validated cert |
| `s3-static-bucket` | private origin bucket |
| `cloudfront-static-site` | OAC, viewer-request function, distribution, bucket policy, alias records |
| `github-oidc-provider` | GitHub Actions OIDC provider |
| `github-oidc-role` | generic OIDC-trusted role (used for plan / apply / deploy) |
| `budget-alert` | monthly cost budget |

To upgrade, bump every `?ref=` in `prod/*.tf` together, then `terraform init -upgrade` and plan.
`terraform init` clones the modules over HTTPS; if that repository is private, see its README
for local and CI access.

Everything runs in account `720181230008` (`prod`, under the `Workloads` OU), region `us-east-1`.
The provider refuses to run against any other account.

## Prerequisites

```bash
brew tap hashicorp/tap && brew install hashicorp/tap/terraform   # >= 1.10
aws sso login --profile fff-prod
export AWS_PROFILE=fff-prod
aws sts get-caller-identity   # Account should be 720181230008
```

## One-time setup

### 1. Terraform state bucket

The backend bucket can't manage itself, so create it once:

```bash
B=fff-tfstate-720181230008
aws s3api create-bucket --bucket $B --region us-east-1
aws s3api put-bucket-versioning --bucket $B --versioning-configuration Status=Enabled
aws s3api put-public-access-block --bucket $B --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

(New buckets get SSE-S3 encryption by default.)

### 2. Move the domain registration into `prod`

The registration starts in the management account (`120306595012`).

1. **Management account** (ideally via an Identity Center role, not root): Route 53 → Domains →
   Registered domains → `fairwayfishfusion.com` → Actions → *Transfer to another AWS account* →
   account `720181230008`. Keep the one-time password it shows.
2. **prod account**, within 3 days: Route 53 → Domains → Requests → accept the transfer with that password.
   Or by CLI:
   `aws route53domains accept-domain-transfer-from-another-aws-account --region us-east-1 --domain-name fairwayfishfusion.com --password '<password>'`
3. Check: `aws route53domains list-domains --region us-east-1` (as `fff-prod`) lists the domain.

DNS keeps resolving throughout: the name servers don't change until step 3 below.

## First apply (staged)

```bash
cd infrastructure/prod
cp secrets.auto.tfvars.example secrets.auto.tfvars   # optional: budget alert email
terraform init

# a) Create the zone and repoint the registration's name servers at it.
terraform apply -target=module.dns

# b) Wait for delegation (minutes, occasionally hours):
dig NS fairwayfishfusion.com +short     # should list the 4 awsdns servers from `terraform output name_servers`

# c) Everything else. ACM validation completes once (b) is true.
terraform apply
```

Then publish the first release: `../../scripts/deploy.sh publish`.

Afterwards, delete the old hosted zone in the management account. Copy over any records you still need first.

## CI/CD

After the first local apply has created the OIDC roles:

1. Push the repo to `github.com/gfilippini83/personal-site-ui`.
2. Settings → Environments: create `prod` and `prod-infra` and limit both to `main`. On `prod-infra`, add yourself as a required reviewer.
3. Settings → Variables: `BUDGET_ALERT_EMAILS` = `["you@example.com"]` (same value as `secrets.auto.tfvars`).

| Workflow | When |
|---|---|
| Terraform plan | push to any non-`main` branch touching `infrastructure/**`, or PR opened; comments the plan on the open PR |
| Terraform apply | push to `main` touching `infrastructure/**`: plan, then apply that plan (in `prod-infra`) |
| Deploy site | push to `main` touching the app; run manually with `release` to roll back |

## Day-to-day

```bash
terraform -chdir=infrastructure/prod plan
./scripts/deploy.sh publish          # build + upload + go live (release id = git sha)
./scripts/deploy.sh list             # releases; * marks the live one
./scripts/deploy.sh activate <id>    # roll back / forward
```
