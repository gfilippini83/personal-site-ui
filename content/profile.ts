export type SocialLink = {
  label: string;
  href: string;
  icon: "github" | "linkedin" | "email" | "resume";
};

export const site = {
  url: "https://fairwayfishfusion.com",
  name: "Garrett Filippini",
};

export const profile = {
  name: "Garrett Filippini",
  title: "Backend & Platform Engineer",
  location: "Denver, CO",
  // Public-safe wording only: see docs/SPEC.md §2 guardrails.
  bio: [
    "I build distributed systems on AWS, and have for 7+ years. At Flock Safety I own the backend of a greenfield evidence-preservation platform and build ClickHouse-backed investigative search for law enforcement.",
    "Before that I was a Senior Platform Engineer at Ibotta, where I tech-led the Redemption History API and managed 1,000+ Terraform resources, and I started out as a full-stack engineer at The Home Depot.",
    "I care about product-minded architecture, and about security that doesn't cost scalability.",
    // TODO(Q7): a line about life off the keyboard (the "fairway fish fusion" story).
  ],
  links: [
    { label: "GitHub", href: "https://github.com/gfilippini83", icon: "github" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/garrett-filippini-a27b90209/",
      icon: "linkedin",
    },
    { label: "Email", href: "mailto:gfilippini4@gmail.com", icon: "email" },
    // TODO(Q5): add { label: "Resume", href: "/resume.pdf", icon: "resume" } once a
    // phone-redacted public/resume.pdf exists.
  ] satisfies SocialLink[],
};
