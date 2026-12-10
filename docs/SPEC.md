# Personal Site — Spec

**Site:** https://fairwayfishfusion.com
**Stack:** Next.js 16.5 (App Router) static export + Tailwind 4 → S3 (private) → CloudFront → ACM / Route 53, all in Terraform.
**AWS account:** `720181230008` · **Env:** `prod` only
**Status:** Draft, 2026-12-09

---

## 1. Goals and acceptance criteria

| # | Acceptance criterion | How it is verified |
|---|---|---|
| AC1 | The local instance runs with no errors | `npm run dev` serves every route with no errors in the terminal or browser console; `npm run lint` and `npm run build` pass clean |
| AC2 | The landing page has a short bio and links to the other pages, GitHub, LinkedIn, etc. | `/` renders the bio, links to `/experience/` (and `/projects/`), and links to GitHub, LinkedIn, the resume and email |
| AC3 | All infrastructure is in Terraform: reusable modules in [`terraform-modules`](https://github.com/gfilippini83/terraform-modules) (originally `./infrastructure/modules/`), consumed by the `./infrastructure/prod/` root and configured via `terraform.tfvars` | `terraform fmt -check -recursive`, `terraform validate` and `terraform plan` run clean in `prod/` |
| AC4 | Boilerplate providers, pinned to account `720181230008` | `allowed_account_ids` set; provider versions pinned in `versions.tf` |
| AC5 | S3 bucket for the UI | A private bucket served only through CloudFront (Origin Access Control) |
| AC6 | CloudFront distribution | Serves `fairwayfishfusion.com` and `www.` over HTTPS |
| AC7 | ACM certificate for `fairwayfishfusion.com` in Terraform | DNS-validated cert in `us-east-1` that covers the apex and `www` |

**Out of scope for v1:** dev/staging environments, CI/CD pipelines, a CMS or blog, analytics, a contact form (it would need a backend).

---

## 2. Content sources and guardrails

| Source | What it holds | Use on the site |
|---|---|---|
| Google Drive: `Resume -- Garrett Filippini.pdf` (2026-12-08) | Current resume: summary, Flock Safety / Ibotta / Home Depot, skills, certs, education | **Primary source.** Its wording is already safe to make public. |
| Google Drive: `Resume - Garrett Filippini` (May 2025) | Older bullets, including **Home Depot details** that the current resume drops | Fills the Home Depot entry |
| Private work notes (kept locally, not in this repo) | Internal employer documents | **Background only. Never published.** See the guardrails below. |
| LinkedIn | https://www.linkedin.com/in/garrett-filippini-a27b90209/ | Linked from the site (the profile itself is behind the auth wall, so it wasn't read) |
| GitHub | https://github.com/gfilippini83 | Linked from the site |

### Guardrails for public content (important)

Internal work documents must never be copied into the site or this repo. None of the following may appear:

- Ticket keys or epic names from internal trackers
- Internal service or project codenames
- Customer and agency names, customer counts beyond what the resume already states, and incident details
- **Any security or authorization finding** from internal work
- Phone number. The resume PDF posted on the site must be a redacted copy with no phone number.

**Rule of thumb:** if a fact is not already in the current resume, it does not go on the site without explicit sign-off.

---

## 3. Information architecture

```
/                 Landing: name, title, bio blurb, CTA links, social links
/experience/      Roles timeline (Flock Safety → Ibotta → Home Depot), skills, certs, education
/projects/        (optional v1) This site, plus anything else public. Can ship as a stub or be cut.
/resume.pdf       Redacted resume (static file in /public)
/404.html         Not-found page (generated from app/not-found.tsx)
```

Shared layout: a minimal header (name → `/`, nav: Experience · Projects) and a footer (GitHub · LinkedIn · Email · ©).

### Landing page copy (draft, from the resume)

> **Garrett Filippini**
> Backend & Platform Engineer · Denver, CO
>
> I build distributed systems on AWS, and have for 7+ years. At Flock Safety I own the backend of a greenfield evidence-preservation platform and build ClickHouse-backed investigative search for law enforcement. Before that I was a Senior Platform Engineer at Ibotta, where I tech-led the Redemption History API and managed 1,000+ Terraform resources. I started as a full-stack engineer at The Home Depot.
>
> I care about product-minded architecture and about security that doesn't cost scalability. Off the keyboard: *(hobby line: fairway / fish / fusion?)*
>
> [Experience →] [Resume (PDF)] · GitHub · LinkedIn · Email

### Experience page content

Each role has: company, title, location, dates and 2–5 bullets, adapted from the current resume.

- **Flock Safety**: Software Engineer III, Investigate (Remote, Jun 2025 – present)
  - *Evidence Mode (greenfield backend owner):* new CJIS-compliant AWS account, Terraform and Step Functions orchestration across Go Lambdas; cross-account PrivateLink; copies about 3M assets and 1.2M records to Parquet in under 10 minutes; customer-managed KMS and FIPS 140-3 TLS.
  - *Convoy investigative vehicle search:* ClickHouse-backed endpoint, a single-pass query with geohash joins and PREWHERE tuning, filters that hold up when the cameras' ML classifications disagree.
  - *Cross-team:* SRE and Security partnership on the CJIS account; S3 Batch Operations asset copy; Bulk PDF export; a compliance feature flag shipped under a state legal deadline.
- **Ibotta**: Senior Platform Engineer, Ibotta Performance Network (Denver, Aug 2021 – Feb 2025)
  - Tech lead for the greenfield Redemption History API. Rewards-as-a-Service APIs that ingest retailer purchase data. API Gateway at p95 ≤ 1s. Over 1,000 Terraform resources managed via Atlantis, with Backstage templates for onboarding clients.
- **The Home Depot**: Software Engineer, Full Stack (Austin, May 2019 – Aug 2021)
  - Certificate-provisioning tooling (Angular/GCP), migrations from AngularJS to React, and a portal for managing GCP firewall rules with ServiceNow auditing.
- **Skills:** Go, TypeScript, Python, Java/Kotlin, SQL · ClickHouse, OpenSearch, Redis, DynamoDB, Parquet/Iceberg · AWS (Step Functions, Lambda, S3, PrivateLink, KMS, IAM, EKS) · Terraform, Kubernetes, GitHub Actions
- **Certs and education:** AWS Solutions Architect – Associate · CJIS Security Awareness · Dickinson College, B.S. Computer Science and B.S. Mathematics

---

## 4. Frontend design

### 4.1 Required config changes (from the bundled Next 16.5 docs: `node_modules/next/dist/docs/app/guides/static-exports.md`)

The current `next.config.ts` turns on `cacheComponents` and `partialPrefetching`, and **the docs say neither is supported with `output: 'export'`.** Target config:

```ts
const nextConfig: NextConfig = {
  output: "export",          // emits ./out
  trailingSlash: true,       // /experience → /experience/index.html (S3-friendly)
  images: { unoptimized: true }, // the default image loader needs a server
  experimental: { agentFeedback: true },
  // cacheComponents and partialPrefetching: removed (unsupported with export)
  turbopack: { rules: { /* keep the existing Tailwind rule */ } },
};
```

Also unavailable with a static export, so do not use: rewrites, redirects, headers, proxy, Server Actions, cookies, or dynamic routes without `generateStaticParams`. Redirects and headers move to CloudFront (§5).

`next/font/google` (Geist) is fine: fonts are fetched at build time and self-hosted in `out/`.

### 4.2 File layout

```
app/
  layout.tsx            # metadata (title template, description, OG), header, footer
  page.tsx              # landing
  experience/page.tsx
  projects/page.tsx     # optional
  not-found.tsx         # → out/404.html
  globals.css
components/
  SiteHeader.tsx  SiteFooter.tsx  SocialLinks.tsx  RoleCard.tsx
content/
  profile.ts            # name, title, location, bio, links: typed, single source of truth
  experience.ts         # Role[]: company, title, location, start, end, bullets
public/
  resume.pdf            # redacted copy
  og.png  favicon.ico
```

- Every page is a **Server Component** with no client JS beyond Next's runtime. No `"use client"` needed for v1.
- Content lives in typed TS modules, not hard-coded in JSX, so edits are one-file changes.
- Styling: Tailwind 4, a single-column layout with `max-w-2xl`, and light/dark via `prefers-color-scheme`. Social icons are inline SVG, so no icon library.
- Metadata: `metadataBase: new URL("https://fairwayfishfusion.com")`, per-page titles, Open Graph and Twitter cards. Optionally `app/sitemap.ts` and `app/robots.ts` with `export const dynamic = "force-static"`.
- Accessibility: semantic landmarks, visible focus states, `rel="noopener noreferrer"` on external links, and AA contrast.

### 4.3 Local dev (AC1)

```bash
npm run dev       # http://localhost:3000, no errors
npm run lint
npm run build     # produces ./out
npx serve out     # optional: preview the exact static artifact
```

Add `out/` to `.gitignore` (`.next/` is already ignored).

---

## 5. AWS accounts and DNS

### 5.1 Account layout (current)

| Account | ID | Role in this project |
|---|---|---|
| `gfilippini` (management) | `120306595012` | Owns the Organization and Identity Center. **The `fairwayfishfusion.com` registration lives here** (expires 2027-01-18, auto-renew on). Nothing else for this site should live here. |
| `prod` | `720181230008` | All site infrastructure. Accessed through IAM Identity Center, role `AdministratorAccess` (start URL in `~/.aws/config`). |

Local auth: the `fff-prod` profile in `~/.aws/config` (SSO session `fff`, us-east-1). Run `aws sso login --profile fff-prod`, then `export AWS_PROFILE=fff-prod`. The provider block does **not** hardcode a profile, so CI can use OIDC later without code changes.

### 5.2 The domain: registration and DNS are separate

A Route 53 **domain registration** and a **hosted zone** are two different things, and they don't have to be in the same account. The registration only stores which name servers the domain delegates to.

**Decision: create a new hosted zone in `prod`, managed by Terraform, and point the registration's name servers at it. The registration moves to `prod` (Option A, decided 2026-12-09).**

| Option | Steps | Trade-off |
|---|---|---|
| **A. Transfer the registration to `prod` (recommended)** | One-time CLI: `aws route53domains transfer-domain-to-another-aws-account --domain-name fairwayfishfusion.com --account-id 720181230008` (run from the management account; returns a password), then `aws route53domains accept-domain-transfer-from-another-aws-account --domain-name fairwayfishfusion.com --password …` (run from `prod` within 3 days). Free, and the expiry date stays the same. Domains API calls go to `us-east-1`. | Afterwards Terraform in `prod` can own the name-server delegation (`aws_route53domains_registered_domain`), so DNS is 100% IaC and the management account holds no workload. Renewals bill to `prod`, which rolls up to the same consolidated bill anyway. |
| B. Leave the registration in management | After `terraform apply` creates the zone, update the name servers once by hand (Route 53 → Registered domains → Edit name servers) to the 4 NS records in the `name_servers` output. | Simpler today, but leaves one manual, un-versioned step in the management account. |

**Either way:**
- When the domain was registered, Route 53 automatically created a hosted zone in the **management** account. Check its records before cutting over: anything worth keeping (MX, TXT verification) gets recreated in the new zone. The old `production.` blog record is presumably dead. Delete the old zone after cutover; it costs $0.50 a month.
- **Order matters for ACM:** the certificate's DNS validation only completes once public DNS delegates to the new zone. So apply in two stages: (1) zone, (2) name-server switch, (3) cert + CloudFront. See §6.6.
- You're currently signed into the management account as **root**. Before any of this, assign your Identity Center user to the management account with a permission set (e.g. `AdministratorAccess`) and use that instead. Keep root for break-glass only, with MFA.

### 5.3 OU for `prod`: done (`Workloads`, `ou-s8yx-9ly5ihor`)

You don't *need* one. Accounts directly under Root work fine, and SCPs can be attached to an account directly. But an OU costs nothing, moving an account is reversible, and it's the conventional place to hang guardrails as you add accounts. Suggested minimal shape:

```
Root
├── gfilippini (management)   ← SCPs never apply to the management account
└── Workloads (OU)
    └── prod
```

Light SCPs worth attaching to `Workloads` later: deny `organizations:LeaveOrganization`; deny disabling CloudTrail. Skip a region-restriction SCP for now: CloudFront, ACM-for-CloudFront, Route 53 and IAM are global or us-east-1 and need careful exemptions.

The Organization/OU/SCP layer is management-account scope. **It doesn't belong in this repo's `prod` root module.** If you want it in Terraform, make it a separate `infrastructure/management/` root later (see §9).

---

## 6. Infrastructure design (Terraform)

### 6.1 Architecture

```
Browser ──HTTPS──▶ Route 53 zone (prod acct): A/AAAA alias apex + www, CAA, SPF/DMARC/null-MX
                     │
                     ▼
              CloudFront distribution ── ACM cert (us-east-1, apex + www)
              │  viewer-request CloudFront Function:
              │    • www.fairwayfishfusion.com → 301 apex
              │    • /path → 301 /path/ ; /path/ → /path/index.html
              │  Response headers policy: managed SecurityHeadersPolicy
              │  Custom errors: 403/404 → /404.html (status 404)
              ▼  Origin Access Control (SigV4)
          S3 bucket (private, Block Public Access on, owner-enforced, SSE-S3)
```

**Why not the S3 "static website hosting" endpoint?** It needs a public bucket and does not speak HTTPS to the origin. A private REST origin with OAC is the current AWS-recommended pattern. The CloudFront Function does the index-document rewriting that website hosting would otherwise provide.

### 6.2 Directory layout

```
infrastructure/
├── modules/                          # reusable, environment-agnostic; no providers, no backends
│   ├── route53-zone/                 # hosted zone + CAA + email-hardening records (+ optional NS delegation)
│   ├── acm-certificate/              # DNS-validated cert + validation records + waiter
│   ├── s3-static-bucket/             # private bucket, BPA, ownership, SSE, versioning, lifecycle
│   ├── cloudfront-static-site/       # OAC, CF Function, distribution, bucket policy, alias records
│   │   └── functions/viewer-request.js.tftpl
│   ├── github-oidc-provider/         # account-wide GitHub Actions OIDC provider
│   ├── github-oidc-role/             # generic OIDC-trusted role (subjects + policies)
│   └── budget-alert/                 # monthly cost budget + email alerts
└── prod/                             # the only root module (environment)
    ├── versions.tf     # required_version, required_providers
    ├── providers.tf    # aws provider, us-east-1, allowed_account_ids, default_tags
    ├── backend.tf      # S3 backend, use_lockfile = true
    ├── main.tf         # module calls + wiring only, no raw resources
    ├── variables.tf    # typed + validated inputs
    ├── terraform.tfvars  # prod values (auto-loaded, committed, no secrets)
    └── outputs.tf
```

Module conventions: each module has `main.tf`, `variables.tf`, `outputs.tf`, `versions.tf` (`required_providers` only) and a short `README.md`. Modules take a `tags` input and never configure providers. All `prod` values come from `terraform.tfvars`. If a dev environment ever appears, it's a sibling `infrastructure/dev/` with its own tfvars and the same modules.

### 6.3 Module interfaces

| Module | Inputs | Creates | Outputs |
|---|---|---|---|
| `route53-zone` | `domain_name`, `manage_registered_domain_ns` (bool, true only with Option A), `email_hardening` (bool, default true), `caa_issuers` (default `["amazon.com"]`) | `aws_route53_zone`; CAA; `TXT "v=spf1 -all"`; `_dmarc TXT "v=DMARC1; p=reject"`; null `MX 0 .`; optionally `aws_route53domains_registered_domain` with the zone's NS | `zone_id`, `name_servers` |
| `acm-certificate` | `domain_name`, `subject_alternative_names`, `zone_id` | `aws_acm_certificate` (DNS, `create_before_destroy`), validation records (`for_each`), `aws_acm_certificate_validation` | `certificate_arn` (validated) |
| `s3-static-bucket` | `bucket_name`, `noncurrent_version_expiration_days` (default 30) | Bucket, public-access block (all true), `BucketOwnerEnforced`, SSE-S3, versioning, lifecycle | `bucket_id`, `bucket_arn`, `bucket_regional_domain_name` |
| `cloudfront-static-site` | `aliases`, `canonical_host`, `certificate_arn`, `bucket_id`, `bucket_arn`, `bucket_regional_domain_name`, `zone_id`, `price_class` | OAC; `aws_cloudfront_function` (`cloudfront-js-2.0`); distribution (settings below); bucket policy (only `cloudfront.amazonaws.com` with `AWS:SourceArn` = this distribution); A + AAAA alias records per alias | `distribution_id`, `distribution_arn`, `distribution_domain_name` |
| `github-oidc-provider` | `create` (bool) | `token.actions.githubusercontent.com` OIDC provider (or looks up the existing one) | `arn` |
| `github-oidc-role` | `role_name`, `oidc_provider_arn`, `subjects` (OIDC `sub` patterns), `managed_policy_arns`, `inline_policies` (name → JSON) | IAM role trusted only for those subjects | `arn`, `name` |
| `budget-alert` | `limit_usd` (default 5), `alert_emails` | `aws_budgets_budget` (monthly COST) with notifications at 80% actual and 100% forecast | `budget_name` |

Distribution settings (in `cloudfront-static-site`): `default_root_object = "index.html"`, `http_version = "http2and3"`, IPv6 on, `viewer_protocol_policy = "redirect-to-https"`, managed `CachingOptimized` cache policy, managed `SecurityHeadersPolicy`, `compress = true`, `minimum_protocol_version = "TLSv1.2_2021"`, `ssl_support_method = "sni-only"`, custom errors 403/404 → `/404.html` with response code 404.

**Bucket ↔ distribution wiring:** the bucket policy needs the distribution ARN, and the distribution needs the bucket's domain name. That's why the bucket policy lives in `cloudfront-static-site`, not in `s3-static-bucket`, which keeps the graph acyclic.

### 6.4 `prod` root

`providers.tf`:
```hcl
provider "aws" {
  region              = var.region            # us-east-1 (needed for the CloudFront cert anyway)
  allowed_account_ids = [var.account_id]      # 720181230008, refuses to run against management
  default_tags { tags = local.tags }          # Project, Environment=prod, ManagedBy=terraform, Repo
}
```

`versions.tf`: `required_version = ">= 1.10"` (for S3-native locking). `hashicorp/aws ~> 6.75` (latest on 2026-12-09; commit `.terraform.lock.hcl`). Terraform CLI 1.17.x.

`terraform.tfvars` (sketch):
```hcl
account_id                  = "720181230008"
region                      = "us-east-1"
domain_name                 = "fairwayfishfusion.com"
price_class                 = "PriceClass_100"
manage_registered_domain_ns = true      # false if the registration stays in management (Option B)
enable_github_oidc          = true      # plan / apply / deploy roles (§6.10)
github_repo                 = "gfilippini83/personal-site-ui"
budget_limit_usd            = 5
```
The budget alert email is a personal address, so don't commit it if the repo will be public. Put it in a gitignored `secrets.auto.tfvars`, or pass `TF_VAR_budget_alert_emails`.

`main.tf` wires: `route53-zone` → `acm-certificate` → `s3-static-bucket` → `cloudfront-static-site` → `budget-alert`. `github.tf` adds the OIDC provider and the three CI roles (§6.10).

`outputs.tf`: `name_servers`, `bucket_name`, `distribution_id`, `distribution_domain_name`, `site_url`, `release_kvs_arn`, `github_role_arns`.

### 6.5 Terraform state

S3 backend in the `prod` account: bucket `fff-tfstate-720181230008`, key `prod/terraform.tfstate`, `encrypt = true`, `use_lockfile = true` (no DynamoDB table needed). The state bucket can't manage itself, so create it once by CLI (versioning on, public access blocked, SSE) and document that in `infrastructure/README.md`.

### 6.6 First-time apply order

1. Create the state bucket (§6.5). `terraform init`.
2. *(Option A)* Transfer the domain registration to `prod` (§5.2).
3. `terraform apply -target=module.route53_zone`. This creates the zone and, with Option A, repoints the registration's NS. With Option B, copy the `name_servers` output into the registration by hand.
4. Wait for delegation: `dig NS fairwayfishfusion.com +short` returns the new `awsdns` servers. This usually takes minutes, but parent-zone TTL can be up to 48h.
5. `terraform apply` (everything else). ACM validation now completes.
6. `scripts/deploy.sh publish` (or push to `main` once CI is set up).
7. Smoke test: `https://fairwayfishfusion.com`, `https://www.…` (→ 301 apex), `/experience/`, `/experience`, an unknown path (→ 404 page), and `curl -I` for security headers.
8. Delete the old hosted zone in the management account once nothing resolves through it.

### 6.7 Deployment: immutable releases

There's no Dockerfile. The site is a static export: Node builds it into `out/`, and there's no server to containerize. GitHub's runners already have Node, and Terraform is installed by `hashicorp/setup-terraform`.

**No new CloudFront distribution per deploy.** A distribution takes 5–15 minutes to deploy, and an alias like `fairwayfishfusion.com` can only be attached to one distribution at a time. Swapping distributions would mean DNS changes and a window where both or neither serve the site. Instead, each deploy is a new **release** behind the same distribution:

1. Build once with `SITE_RELEASE=<git sha>` (stamped into `<meta name="site-release">`).
2. Upload to `s3://<bucket>/releases/<sha>/`. Earlier releases are never touched.
3. Write `active_release = <sha>` to a **CloudFront KeyValueStore**. The viewer-request function reads it and prefixes every URI: `/experience/` → `/releases/<sha>/experience/index.html`. This takes seconds and needs no distribution update. Terraform owns the store but never its keys, so there's no drift.
4. Copy that release's `404.html` to the bucket root. CloudFront fetches custom error pages directly, without running the function.
5. Invalidate `/*`. Strictly, only the error page needs it: the function runs before the cache lookup, so a new release means new cache keys.
6. Verify: poll the homepage until it serves the new `site-release`.

**Rollback** is step 3 with an older ID: `scripts/deploy.sh activate <id>`, or the deploy workflow run manually with a `release` input. `scripts/deploy.sh list` shows what's uploaded and what's live.

Caching: `_next/static/*` is `max-age=31536000, immutable`. HTML and RSC payloads are `max-age=0, s-maxage=31536000, must-revalidate`: browsers revalidate (their URL doesn't change between releases), while CloudFront keeps them, since its cache key includes the release.

### 6.8 What's in scope, and what was considered and left out

| Item | v1? | Why |
|---|---|---|
| Route 53 hosted zone in `prod` | **Yes (new)** | The domain's zone has to live with the infra (§5.2) |
| CAA record limiting issuance to Amazon | **Yes (new)** | One record; blocks mis-issuance by other CAs |
| SPF `-all`, DMARC `p=reject`, null MX | **Yes (new)** | The domain sends no mail, so this stops spoofing of `@fairwayfishfusion.com`. Drop these if you ever add email on the domain. |
| AWS Budget alert | **Yes (new)** | Free; it's a personal account |
| GitHub OIDC roles (plan / apply / deploy) | **Yes** | CI without long-lived keys (§6.10) |
| Release pointer (CloudFront KeyValueStore) | **Yes** | Atomic deploys and instant rollback (§6.7); about $0.03 per 1M reads |
| Dockerfile | No | Static export; nothing to containerize |
| Pruning old releases | No | About 1 MB each; add a keep-last-N step if it ever matters |
| Domain NS delegation in Terraform | Yes with Option A | Makes DNS fully IaC |
| CloudFront access logs | No | Low value for a personal site; easy to add later |
| AWS WAF | No | About $5–8 a month minimum; little to protect on a static site behind CloudFront |
| Custom CSP headers policy | No | The managed SecurityHeadersPolicy covers HSTS, nosniff and frame options. A CSP for Next's inline scripts needs hashes, so do it as a follow-up. |
| DNSSEC | No | Needs a KMS key and DS records at the registrar; adds operational risk for little gain |
| Organizations / OU / SCPs / Identity Center | No, not in this root | Management-account scope (§5.3) |

### 6.9 Rough cost

Hosted zone $0.50/mo, budget free, ACM free, S3 and CloudFront pennies (the free tier covers 1 TB / 10M requests), and the domain about $13/yr (already paying). **About $0.50–1 a month on top of the domain.**

### 6.10 CI/CD (GitHub Actions)

| Workflow | Trigger | What it does | AWS role (OIDC `sub`) |
|---|---|---|---|
| `terraform-plan.yml` | push to any branch except `main` touching `infrastructure/**`; PR opened/reopened; manual; `workflow_call` | fmt check → init → validate → plan, posted to the job summary **and as one PR comment that's updated on each run** (rendered by `.github/scripts/render-plan-report.sh`) | `…-github-terraform-plan`: `ref:refs/heads/*` and `pull_request`. ReadOnlyAccess plus writing the state lock file. |
| `terraform-apply.yml` | push to `main` touching `infrastructure/**`; manual | Calls the plan workflow (saves `tfplan`), then applies **that saved plan** in the `prod-infra` environment, only if there are changes | `…-github-terraform-apply`: `environment:prod-infra`. AdministratorAccess. |
| `deploy-site.yml` | push to `main` touching the app; manual (optional `release` input = rollback) | lint → build → upload artifact; then in the `prod` environment: `scripts/deploy.sh publish` (or `activate` for rollback) | `…-github-site-deploy`: `environment:prod`. Site bucket, release KVS and invalidation only. |

Notes:
- When a job declares `environment:`, GitHub's OIDC `sub` becomes `repo:<repo>:environment:<name>` instead of the branch. So the powerful roles are reachable only from jobs in those environments, and environment protection rules (required reviewers, allowed branches) gate them.
- **Subject format:** repos created after 2026-07-15 get GitHub's immutable OIDC subject, `repo:<owner>@<owner_id>/<repo>@<repo_id>:…`, and can't opt out. This repo's IDs (owner `38674373`, repo `1490496119`) are pinned in `terraform.tfvars`, so a deleted-and-recreated repo with the same name can't assume the roles.
- **Bootstrapping:** the roles are created by the first local `terraform apply`. After that, CI manages everything, including its own roles.
- One-time GitHub setup: create the `prod` and `prod-infra` environments (restrict both to `main`; add yourself as required reviewer on `prod-infra`). Required reviewers on a private repo need a paid GitHub plan. Set the repo variable `BUDGET_ALERT_EMAILS` (JSON list) so CI plans match local ones.
- The saved-plan artifact is kept 1 day. It contains no secrets, but on a public repo any signed-in user can download artifacts.

## 7. Implementation plan

1. **Frontend scaffold:** update `next.config.ts` (§4.1), add the `content/` modules, layout/header/footer, the `/`, `/experience/` and not-found pages, and remove the starter assets.
2. **Content pass:** bio and roles from the resume, the §2 guardrails, and a redacted `resume.pdf`.
3. **Local verification (AC1):** dev, lint and build all clean; `npx serve out`, click through every route.
4. **Terraform modules:** write `infrastructure/modules/*` and the `prod` root, then `terraform fmt -check -recursive`, `validate`, `plan` (AC3–AC7).
5. **Account prep (you):** Identity Center access to the management account, SSO profile for `prod`, domain transfer (Option A), optional `Workloads` OU.
6. **Staged apply and deploy:** §6.6, only after `plan` has been reviewed.
7. **Smoke test:** §6.6 step 7, plus Lighthouse (aiming for ≥ 95).

---

## 8. Open questions

| # | Question | Default if unanswered |
|---|---|---|
| Q3 | Any records in the management account's existing hosted zone to carry over (MX, TXT verifications)? | None; start clean |
| Q4 | Publish an email address? If yes, which one? (It also decides whether the SPF/DMARC/null-MX records fit.) | `mailto:` to your personal email; the domain itself sends no mail |
| Q5 | Publish a resume PDF? | Yes, with the phone number redacted |
| Q6 | Keep `/projects/` in v1? | Ship it with one entry (this site) |
| Q7 | Hobby / "fairway fish fusion" line for the bio? | TODO placeholder |

## 9. Environment notes and later work

- Terraform 1.17.3 (`hashicorp/tap`) and AWS CLI v2 are installed; the `fff-prod` SSO profile works. No git remote yet.
- **Later, separate root:** `infrastructure/management/` for Organizations (the `Workloads` OU, SCPs) and Identity Center assignments, applied with management-account credentials. It's kept apart from `prod` so a prod apply can never touch org-level resources.
- **Later:** a site lint/build check on feature branches (today only `main` builds run lint).
