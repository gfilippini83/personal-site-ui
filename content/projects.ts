export type Project = {
  name: string;
  description: string;
  href?: string;
  tags: string[];
};

export const projects: Project[] = [
  {
    name: "fairwayfishfusion.com",
    description:
      "This site: a statically exported Next.js app served from a private S3 bucket through CloudFront, with ACM, Route 53 and everything else defined in modular Terraform.",
    href: "https://github.com/gfilippini83",
    tags: ["Next.js", "Tailwind", "Terraform", "CloudFront", "S3"],
  },
];
