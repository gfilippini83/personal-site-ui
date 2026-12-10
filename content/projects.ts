export type Project = {
  name: string;
  description: string;
  href?: string;
  /** Internal page with more detail, e.g. the architecture write-up. */
  detailsHref?: string;
  tags: string[];
};

export const projects: Project[] = [
  {
    name: "fairwayfishfusion.com",
    description:
      "This site: a statically exported Next.js app served from a private S3 bucket through CloudFront, with immutable releases, keyless GitHub Actions deploys over OIDC, and everything defined in modular Terraform.",
    href: "https://github.com/gfilippini83/personal-site-ui",
    detailsHref: "/architecture/",
    tags: ["Next.js", "Tailwind", "Terraform", "CloudFront", "S3", "GitHub Actions"],
  },
  {
    name: "blulakemgmt.com",
    description:
      "Marketing site for Blue Lake Management, a management, capital and advisory firm. Built on the same architecture as this site and deployed into its own AWS account from the shared Terraform modules, with versioned, atomic releases and rollbacks, plus inbound mail through ImprovMX and outbound through Amazon SES.",
    href: "https://blulakemgmt.com",
    tags: ["Next.js", "Tailwind", "Terraform", "CloudFront", "S3", "SES", "GitHub Actions"],
  },
];
