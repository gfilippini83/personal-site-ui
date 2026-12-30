export type Project = {
  name: string;
  description: string;
  href?: string;
  /** Internal page with more detail, e.g. the architecture write-up. */
  detailsHref?: string;
  /** Link text for detailsHref. Defaults to "See how it's built". */
  detailsLabel?: string;
  tags: string[];
};

export const projects: Project[] = [
  {
    name: "Streaming Postgres and Kafka into ClickHouse",
    description:
      "A real-time analytics pipeline on synthetic data: Postgres CDC and a Kafka topic flow from two locked-down EC2 instances into ClickHouse Cloud through ClickPipes, then materialized views re-sort and roll up the data for fast queries. The write-up includes the SQL, the measurements, and the course and labs I studied from.",
    detailsHref: "/projects/clickhouse-pipeline/",
    detailsLabel: "Read the write-up",
    tags: ["ClickHouse", "ClickPipes", "Kafka", "Postgres CDC", "Terraform", "EC2"],
  },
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
