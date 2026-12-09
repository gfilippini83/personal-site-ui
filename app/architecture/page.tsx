import type { Metadata } from "next";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { site } from "@/content/profile";

export const metadata: Metadata = {
  title: "Architecture",
  description: "How fairwayfishfusion.com is built and deployed on AWS, and what's next.",
};

const sections = [
  {
    title: "Request path",
    items: [
      "Route 53 answers for the apex and www; CloudFront terminates TLS with an ACM certificate and adds HSTS and other security headers.",
      "A CloudFront Function canonicalises the host and trailing slash, then reads the live release ID from a CloudFront KeyValueStore and rewrites /experience/ to /releases/<sha>/experience/index.html.",
      "The S3 bucket is private. CloudFront reads it with Origin Access Control, and the bucket policy only trusts this one distribution.",
    ],
  },
  {
    title: "Immutable releases",
    items: [
      "Every build is uploaded to its own prefix and never modified. Going live is one KeyValueStore write that takes effect in seconds, with no distribution update.",
      "Because the function runs before the cache lookup, a new release means new cache keys. Rolling back means pointing the key at an older release.",
      "Each page carries its release ID, so the deploy job checks the live site before it reports success.",
    ],
  },
  {
    title: "Delivery",
    items: [
      "Every push to a branch runs terraform plan and posts it to the pull request. Merging to main plans again and applies exactly that saved plan after an approval.",
      "GitHub Actions authenticates to AWS with short-lived OIDC credentials. There are no stored access keys, and each role is scoped: plan is read-only, and the deploy role can only touch the site bucket, the release pointer and invalidations.",
      "Infrastructure is modular Terraform: reusable modules consumed by a prod root, with state in S3 and native locking.",
    ],
  },
  {
    title: "Next: an API on EKS",
    items: [
      "A containerised microservice on EKS, running in private subnets inside a dedicated VPC.",
      "An Application Load Balancer in public subnets terminates TLS for api.fairwayfishfusion.com and routes to the service.",
      "The API is a sibling subdomain, so it is same-site with the frontend: cookies can stay SameSite=Strict. It is still a different origin, so the service allows exactly one: https://fairwayfishfusion.com.",
      "Same pattern as the rest of the stack: Terraform modules, OIDC-based CI/CD, least-privilege roles.",
    ],
  },
];

export default function ArchitecturePage() {
  return (
    <div className="space-y-12 pt-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Architecture</h1>
        <p className="text-muted">
          How this site is built and shipped on AWS. The source is{" "}
          <a href={site.repo} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
            on GitHub
          </a>
          .
        </p>
      </header>

      {/* The diagram is wider than the text column on large screens. */}
      <div className="lg:-mx-24">
        <ArchitectureDiagram />
      </div>

      <div className="space-y-10">
        {sections.map((s) => (
          <section key={s.title} className="space-y-3" aria-labelledby={slug(s.title)}>
            <h2 id={slug(s.title)} className="text-xl font-semibold tracking-tight">
              {s.title}
            </h2>
            <ul className="list-disc space-y-2 pl-5 marker:text-line">
              {s.items.map((item) => (
                <li key={item} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
