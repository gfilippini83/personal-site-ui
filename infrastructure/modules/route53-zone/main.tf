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

# The domain sends no mail: tell receivers to reject anything claiming to be from it.
resource "aws_route53_record" "spf" {
  count   = var.email_hardening ? 1 : 0
  zone_id = aws_route53_zone.this.zone_id
  name    = var.domain_name
  type    = "TXT"
  ttl     = 3600
  records = ["v=spf1 -all"]
}

resource "aws_route53_record" "dmarc" {
  count   = var.email_hardening ? 1 : 0
  zone_id = aws_route53_zone.this.zone_id
  name    = "_dmarc.${var.domain_name}"
  type    = "TXT"
  ttl     = 3600
  records = ["v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s"]
}

# RFC 7505 null MX: the domain accepts no mail.
resource "aws_route53_record" "null_mx" {
  count   = var.email_hardening ? 1 : 0
  zone_id = aws_route53_zone.this.zone_id
  name    = var.domain_name
  type    = "MX"
  ttl     = 3600
  records = ["0 ."]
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
