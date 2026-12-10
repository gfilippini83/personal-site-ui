export type SocialLink = {
  label: string;
  href: string;
  icon: "github" | "linkedin" | "email" | "resume";
};

/** A photo in /public. width/height are the file's intrinsic pixel size. */
export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** Larger copy shown when the photo is enlarged; loaded only on click. */
  large?: { src: string; width: number; height: number };
};

export const site = {
  url: "https://fairwayfishfusion.com",
  name: "Garrett Filippini",
  repo: "https://github.com/gfilippini83/personal-site-ui",
};

// Public-safe wording only: no internal codenames, ticket IDs, customer names or
// security findings (docs/SPEC.md §2). Everything here is resume-level.
export const profile = {
  name: "Garrett Filippini",
  title: "Backend & Platform Engineer",
  location: "Denver, CO",

  /** Short hero intro. */
  lede: "I build distributed systems on AWS, and have for 7+ years: the data pipelines, permission boundaries and infrastructure that everything above them depends on.",

  /** Longer "About" section on the landing page. */
  about: [
    "At Flock Safety I own the backend of a greenfield evidence-preservation platform. I took it from an empty AWS account to production: account and network setup, Step Functions orchestration across Go Lambdas, and a pipeline that copies millions of assets and writes over a million records to Parquet in under ten minutes. Then we stood the whole stack up again inside a CJIS compliance boundary, with cross-account PrivateLink, customer-managed encryption and FIPS-validated TLS. Alongside that, I build ClickHouse-backed investigative search used by police departments.",
    "Before Flock I spent three and a half years on the platform team behind Ibotta's Performance Network. I tech-led a greenfield Redemption History API and turned client onboarding into a pull request, with Terraform managing more than a thousand resources. I started out at The Home Depot as a full-stack engineer, building internal tooling for certificate provisioning and firewall management on GCP.",
    "I studied computer science and mathematics at Dickinson College, and I'm an AWS Certified Solutions Architect.",
  ],

  /** "Why Fairway Fish Fusion?" section, shown above the photo strip. */
  origin: [
    "Before it was a portfolio, fairwayfishfusion.com was a blog I ran about the two things that fill my weekends: golf and fly fishing. The name was the whole pitch: fairways and fish, fused into one site.",
    "In Colorado the two fit together better than you'd think. A morning tee time and an evening on a river is about as good as a summer day gets. I wrote about both: rounds and courses, rivers and the flies that worked, and the trips where the clubs and the fly rod rode in the same car.",
    "They have more in common than initially may appear. Both reward patience and reading conditions: wind and green speed on the course, water levels and what's hatching on the river. Most days come down to small adjustments rather than one perfect swing or cast, and that habit has carried over to engineering more than I expected.",
    "The blog has since retired, but the name stuck. The domain is my professional home now, and the photos below prove the hobbies haven't gone anywhere. Lately there's even been more saltwater than I planned on.",
  ],

  /** "How I work" principles. */
  principles: [
    {
      title: "Own the problem, not the ticket",
      body: "A lot of my best work starts as something nobody has scoped yet. I'd rather write the ambiguous ticket, break it into a plan and see it through than wait for someone to hand it over.",
    },
    {
      title: "Simplify before you scale",
      body: "The designs I'm proudest of got smaller on the way to production. Once the real coordination problem was clear, three Lambdas, a state machine and a cache became one function.",
    },
    {
      title: "Hunt for quiet failures",
      body: "The bugs that matter most return plausible answers instead of errors. I look for them at design time by asking how the data can disagree with itself, especially when the people relying on the results can't easily tell.",
    },
    {
      title: "Security by default",
      body: "Least-privilege roles, keys that never leave the cloud, encryption you control, and authorization questions raised during design rather than after launch.",
    },
    {
      title: "Write it down",
      body: "Design docs that record the reversals as well as the decisions, and honest reviews of my own systems after they ship.",
    },
  ],

  /** Headshot shown in the hero. Set to undefined to hide. */
  portrait: {
    src: "/images/portrait.jpg",
    alt: "Garrett Filippini in glasses and a tuxedo, smiling",
    width: 320,
    height: 320,
  } as Photo | undefined,

  /**
   * "Off the keyboard" photo strip; empty hides the section. Files in /public/images
   * are resized copies with all metadata (including GPS) removed.
   */
  photos: [
    {
      src: "/images/trout-river.jpg",
      large: { src: "/images/trout-river-lg.jpg", width: 1440, height: 1920 },
      alt: "Garrett standing in a river holding a rainbow trout",
      width: 800,
      height: 1067,
      caption: "Rainbow trout, Colorado",
    },
    {
      src: "/images/golf-green.jpg",
      large: { src: "/images/golf-green-lg.jpg", width: 1440, height: 1920 },
      alt: "Garrett holding a putter beside the pin on a mountain golf course, a Colorado flag on the pin",
      width: 800,
      height: 1067,
      caption: "On the green",
    },
    {
      src: "/images/striped-bass.jpg",
      large: { src: "/images/striped-bass-lg.jpg", width: 1440, height: 1920 },
      alt: "Garrett on a boat holding up a large striped bass on a foggy morning",
      width: 800,
      height: 1067,
      caption: "Striped bass in the fog",
    },
    {
      src: "/images/golf-foursome.jpg",
      large: { src: "/images/golf-foursome-lg.jpg", width: 1440, height: 1080 },
      alt: "Garrett, in a white polo on the left, with three friends on a fairway beside a pond at sunset",
      width: 800,
      height: 600,
      caption: "A round with friends",
    },
    {
      src: "/images/surf-striper.jpg",
      large: { src: "/images/surf-striper-lg.jpg", width: 1440, height: 1920 },
      alt: "Garrett in a rain jacket holding a striped bass in the surf under grey skies",
      width: 800,
      height: 1067,
      caption: "Striper from the surf",
    },
    {
      src: "/images/night-shark.jpg",
      large: { src: "/images/night-shark-lg.jpg", width: 1440, height: 1920 },
      alt: "Garrett with a headlamp unhooking a small shark on a beach at night",
      width: 800,
      height: 1067,
      caption: "Shark fishing from the beach at night",
    },
    {
      src: "/images/boat-selfie.jpg",
      large: { src: "/images/boat-selfie-lg.jpg", width: 1440, height: 1920 },
      alt: "Selfie of Garrett in sunglasses on the deck of a sailboat, open water behind him",
      width: 800,
      height: 1067,
      caption: "Out on the water",
    },
    {
      src: "/images/summer-friends.jpg",
      large: { src: "/images/summer-friends-lg.jpg", width: 1440, height: 955 },
      alt: "Garrett, center in glasses, with four friends in front of a shingled house",
      width: 800,
      height: 531,
      caption: "Summer with friends",
    },
  ] as Photo[],

  links: [
    { label: "GitHub", href: "https://github.com/gfilippini83", icon: "github" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/garrett-filippini-a27b90209/",
      icon: "linkedin",
    },
    { label: "Email", href: "mailto:garrett@fairwayfishfusion.com", icon: "email" },
    // TODO(Q5): add { label: "Resume", href: "/resume.pdf", icon: "resume" } once a
    // phone-redacted public/resume.pdf exists.
  ] satisfies SocialLink[],
};
