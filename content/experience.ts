// Adapted from the public resume. Do not add internal codenames, ticket IDs,
// customer names or security findings (docs/SPEC.md §2).

export type RoleSection = { heading?: string; bullets: string[] };

export type Role = {
  company: string;
  title: string;
  team?: string;
  location: string;
  start: string;
  end: string;
  sections: RoleSection[];
};

export const roles: Role[] = [
  {
    company: "Flock Safety",
    title: "Software Engineer III",
    team: "Investigate",
    location: "Remote",
    start: "Jun 2025",
    end: "Present",
    sections: [
      {
        heading: "Evidence Mode: greenfield backend owner",
        bullets: [
          "Led the platform from an empty AWS account: a new CJIS-compliant account, Terraform providers, and Step Functions orchestration across five Go Lambdas.",
          "Built cross-account connectivity over AWS PrivateLink so the new account reaches specific Kubernetes workloads in existing accounts.",
          "Copies ~3M assets to persistent storage and writes 1.2M records to Parquet with remapped references in under 10 minutes, using sub-windowed extraction, streaming Lambdas, batch reconciliation and Distributed Map.",
          "Customer-managed KMS encryption and CJIS code hardening with FIPS 140-3 validated TLS.",
        ],
      },
      {
        heading: "Convoy: investigative vehicle search",
        bullets: [
          "Core backend engineer on a feature that finds vehicles traveling with a suspect vehicle across cameras; built its ClickHouse-backed endpoint and shipped features requested by police departments.",
          "Designed a single-pass query with geohash joins and PREWHERE tuning, moved geo aggregations onto ClickHouse, and authored a schema review recommending a sort-key inversion.",
          "Designed vehicle-fingerprint filters that stay accurate when cameras' ML classifications disagree.",
        ],
      },
      {
        heading: "Cross-team",
        bullets: [
          "Partnered with SRE and Security to plan and stand up a new CJIS account and keep it compliant.",
          "Co-developed an S3 Batch Operations asset-copy mechanism that cut the cost and complexity of large copies.",
          "Owned bulk PDF export across services, and shipped a compliance feature flag under a state legal deadline.",
        ],
      },
    ],
  },
  {
    company: "Ibotta",
    title: "Senior Platform Engineer",
    team: "Ibotta Performance Network",
    location: "Denver, CO",
    start: "Aug 2021",
    end: "Feb 2025",
    sections: [
      {
        bullets: [
          "Tech-led the greenfield Redemption History project, letting clients show each user's redemption history through our APIs; owned the architecture and broke delivery into milestones, epics and stories.",
          "Built business-facing Rewards-as-a-Service APIs that ingest purchase data from major retailers, using event-driven AWS architecture; API Gateway paths held a p95 of about 1 second.",
          "Managed 1,000+ resources in Terraform through Atlantis PR workflows; added tfvars-driven client zones and a Backstage template so non-engineers could onboard clients by opening a PR.",
        ],
      },
    ],
  },
  {
    company: "The Home Depot",
    title: "Software Engineer (Full Stack)",
    location: "Austin, TX",
    start: "May 2019",
    end: "Aug 2021",
    sections: [
      {
        bullets: [
          "Built certificate-provisioning software (Angular, GCP) enabling internal HTTPS to provisioned servers.",
          "Built a portal to add, remove and update GCP firewall rules across project spaces, integrated with ServiceNow for auditing.",
          "Migrated several applications from AngularJS to React.",
        ],
      },
    ],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Go", "TypeScript", "JavaScript", "Python", "Java", "Kotlin", "SQL"] },
  {
    group: "Data",
    items: ["ClickHouse", "OpenSearch / Elasticsearch", "Redis", "DynamoDB", "RDS", "Parquet", "Iceberg"],
  },
  {
    group: "AWS",
    items: ["Step Functions", "Lambda", "S3 Batch Operations", "PrivateLink", "SQS / SNS", "KMS", "IAM", "API Gateway", "EKS"],
  },
  {
    group: "Infra & CI/CD",
    items: ["Terraform", "Kubernetes", "Helm", "Docker", "GitHub Actions", "Atlantis", "Datadog", "gRPC / Protobuf", "Auth0"],
  },
];

export const credentials = {
  certifications: ["AWS Certified Solutions Architect – Associate", "CJIS Security Awareness Training"],
  education: "Dickinson College: B.S. Computer Science and B.S. Mathematics",
};
