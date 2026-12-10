resource "aws_route53_zone" "this" {
  name    = var.domain_name
  comment = "Managed by Terraform"
  tags    = var.tags
}

resource "aws_route53_record" "caa" {
  zone_id = aws_route53_zone.this.zone_id
  name    = var.domain_name
  type    = "CAA"
  ttl     = 3600
  records = [for issuer in var.caa_issuers : "0 issue \"${issuer}\""]
}

# Mail records. With the defaults (no mx_records, no spf_includes, DMARC reject)
# the domain neither sends nor receives mail, which blocks spoofing of it.

locals {
  spf_record = length(var.spf_includes) == 0 ? "v=spf1 -all" : join(" ", concat(
    ["v=spf1"],
    [for i in var.spf_includes : "include:${i}"],
    ["~all"],
  ))

  # Strict DKIM alignment (SES signs as the apex). Relaxed SPF alignment, since
  # SES's bounce (MAIL FROM) domain is a subdomain of the apex.
  dmarc_record = join("; ", compact([
    "v=DMARC1",
    "p=${var.dmarc_policy}",
    "sp=${var.dmarc_policy}",
    "adkim=s",
    "aspf=r",
    var.dmarc_rua == null ? "" : "rua=mailto:${var.dmarc_rua}",
  ]))
}

resource "aws_route53_record" "spf" {
  zone_id = aws_route53_zone.this.zone_id
  name    = var.domain_name
  type    = "TXT"
  ttl     = 3600
  records = [local.spf_record]
}

resource "aws_route53_record" "dmarc" {
  zone_id = aws_route53_zone.this.zone_id
  name    = "_dmarc.${var.domain_name}"
  type    = "TXT"
  ttl     = 3600
  records = [local.dmarc_record]
}

# Inbound mail servers, or an RFC 7505 null MX ("accepts no mail") when none are set.
resource "aws_route53_record" "mx" {
  zone_id = aws_route53_zone.this.zone_id
  name    = var.domain_name
  type    = "MX"
  ttl     = 3600
  records = length(var.mx_records) > 0 ? var.mx_records : ["0 ."]
}

# These records used to be optional (count = var.email_hardening ? 1 : 0).
moved {
  from = aws_route53_record.spf[0]
  to   = aws_route53_record.spf
}

moved {
  from = aws_route53_record.dmarc[0]
  to   = aws_route53_record.dmarc
}

moved {
  from = aws_route53_record.null_mx[0]
  to   = aws_route53_record.mx
}

# Adopts the existing registration (no purchase). Destroying this resource only
# removes it from state; the registration itself is never deleted by Terraform.
resource "aws_route53domains_registered_domain" "this" {
  count       = var.manage_registered_domain_ns ? 1 : 0
  domain_name = var.domain_name

  dynamic "name_server" {
    for_each = aws_route53_zone.this.name_servers
    content {
      name = name_server.value
    }
  }

  tags = var.tags
}
