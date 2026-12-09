# The state bucket is created once by hand; see infrastructure/README.md.
terraform {
  backend "s3" {
    bucket       = "fff-tfstate-720181230008"
    key          = "prod/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
