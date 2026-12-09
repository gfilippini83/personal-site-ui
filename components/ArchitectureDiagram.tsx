// Static architecture diagram for /architecture/. Pure SVG (no client JS);
// colours come from the site's CSS variables so it follows light/dark mode.

type Variant = "live" | "ci" | "future";

const stroke: Record<Variant, string> = {
  live: "var(--accent)",
  ci: "var(--foreground)",
  future: "var(--muted)",
};

const W = 200; // box width
const COL = [30, 270, 510, 770]; // column x positions

function Box({
  x,
  y,
  h = 96,
  title,
  lines,
  variant,
}: {
  x: number;
  y: number;
  h?: number;
  title: string;
  lines: string[];
  variant: Variant;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={W}
        height={h}
        rx={10}
        style={{ fill: "var(--card)", stroke: stroke[variant] }}
        strokeWidth={variant === "live" ? 1.75 : 1.25}
        strokeDasharray={variant === "future" ? "6 5" : undefined}
      />
      <text x={x + 14} y={y + 26} fontSize={15} fontWeight={600} style={{ fill: "var(--foreground)" }}>
        {title}
      </text>
      {lines.map((line, i) => (
        <text key={line} x={x + 14} y={y + 48 + i * 18} fontSize={12} style={{ fill: "var(--muted)" }}>
          {line}
        </text>
      ))}
    </g>
  );
}

function Arrow({ d, variant, label, lx, ly, anchor = "middle" }: {
  d: string;
  variant: Variant;
  label?: string;
  lx?: number;
  ly?: number;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <g>
      <path
        d={d}
        fill="none"
        style={{ stroke: stroke[variant] }}
        strokeWidth={1.5}
        strokeDasharray={variant === "future" ? "6 5" : undefined}
        markerEnd={`url(#arrow-${variant})`}
      />
      {label && (
        <text x={lx} y={ly} fontSize={11} textAnchor={anchor} style={{ fill: "var(--muted)" }}>
          {label}
        </text>
      )}
    </g>
  );
}

function LaneLabel({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} fontSize={11} fontWeight={600} letterSpacing="0.08em" style={{ fill: "var(--muted)" }}>
      {children}
    </text>
  );
}

export function ArchitectureDiagram() {
  return (
    <figure className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-line bg-card/40 p-2">
        <svg
          viewBox="0 0 1000 640"
          role="img"
          aria-labelledby="arch-title arch-desc"
          className="h-auto w-full min-w-[720px] font-sans"
        >
          <title id="arch-title">fairwayfishfusion.com architecture on AWS</title>
          <desc id="arch-desc">
            Visitors reach the site through Route 53 and CloudFront, which serves the live release from a private S3
            bucket. GitHub Actions plans and applies Terraform and publishes releases using IAM roles assumed over
            OIDC. Planned: an API at api.fairwayfishfusion.com, served by an Application Load Balancer in front of an
            EKS cluster in private subnets.
          </desc>

          <defs>
            {(Object.keys(stroke) as Variant[]).map((v) => (
              <marker
                key={v}
                id={`arrow-${v}`}
                viewBox="0 0 10 10"
                refX={9}
                refY={5}
                markerWidth={7}
                markerHeight={7}
                orient="auto-start-reverse"
              >
                <path d="M0 0 L10 5 L0 10 z" style={{ fill: stroke[v] }} />
              </marker>
            ))}
          </defs>

          {/* ---------------- Lane 1: request path ---------------- */}
          <LaneLabel x={30} y={44}>
            REQUEST PATH
          </LaneLabel>
          <Box x={COL[0]} y={60} variant="live" title="Visitor's browser" lines={["fairwayfishfusion.com", "HTTPS only (HSTS)"]} />
          <Box x={COL[1]} y={60} variant="live" title="Route 53" lines={["apex + www → CloudFront", "CAA · SPF · DMARC", "registrar NS in Terraform"]} />
          <Box
            x={COL[2]}
            y={60}
            variant="live"
            title="CloudFront"
            lines={["ACM TLS · security headers", "Function reads KeyValueStore", "/x/ → /releases/<sha>/x/"]}
          />
          <Box x={COL[3]} y={60} variant="live" title="S3 (private)" lines={["Origin Access Control", "releases/<sha>/…", "versioned · encrypted"]} />
          <Arrow d="M230 108 H268" variant="live" />
          <Arrow d="M470 108 H508" variant="live" />
          <Arrow d="M710 108 H768" variant="live" label="SigV4" lx={740} ly={100} />

          {/* ---------------- Lane 2: delivery ---------------- */}
          <LaneLabel x={270} y={214}>
            DELIVERY
          </LaneLabel>
          <Box x={COL[1]} y={230} variant="ci" title="GitHub repo" lines={["Next.js static export", "Terraform modules + prod", "PRs get a plan comment"]} />
          <Box x={COL[2]} y={230} variant="ci" title="GitHub Actions" lines={["plan on every branch", "apply on main (approved)", "deploy: build → release"]} />
          <Box x={COL[3]} y={230} variant="ci" title="IAM roles (OIDC)" lines={["no stored AWS keys", "plan: read-only", "apply · deploy: scoped"]} />
          <Arrow d="M470 278 H508" variant="ci" />
          <Arrow d="M710 278 H768" variant="ci" label="OIDC" lx={740} ly={270} />
          {/* deploy: upload release to S3 */}
          <Arrow d="M900 230 V160" variant="ci" label="upload release" lx={908} ly={200} anchor="start" />
          {/* deploy: flip the release pointer */}
          <Arrow d="M790 230 V195 H660 V160" variant="ci" label="set live release" lx={668} ly={189} anchor="start" />

          {/* ---------------- Lane 3: future API ---------------- */}
          <rect
            x={20}
            y={362}
            width={965}
            height={228}
            rx={14}
            fill="none"
            style={{ stroke: "var(--line)" }}
            strokeDasharray="4 6"
          />
          <LaneLabel x={148} y={386}>
            NEXT · API ON EKS (PLANNED)
          </LaneLabel>
          <rect
            x={495}
            y={404}
            width={482}
            height={172}
            rx={12}
            fill="none"
            style={{ stroke: "var(--muted)" }}
            strokeDasharray="2 5"
          />
          <text x={507} y={424} fontSize={11} style={{ fill: "var(--muted)" }}>
            VPC
          </text>
          <Box x={COL[1]} y={440} variant="future" title="Route 53" lines={["api.fairwayfishfusion.com", "alias → ALB"]} />
          <Box x={COL[2]} y={440} variant="future" title="ALB" lines={["Application Load Balancer", "public subnets · ACM TLS"]} />
          <Box x={COL[3]} y={440} variant="future" title="EKS" lines={["private subnets", "microservice pods", "CORS: one allowed origin"]} />
          <Arrow d="M130 156 V488 H268" variant="future" label="API requests" lx={142} ly={480} anchor="start" />
          <Arrow d="M470 488 H508" variant="future" />
          <Arrow d="M710 488 H768" variant="future" label="targets" lx={740} ly={480} />

          {/* ---------------- Legend ---------------- */}
          <g fontSize={11} style={{ fill: "var(--muted)" }}>
            <line x1={30} y1={616} x2={60} y2={616} style={{ stroke: "var(--accent)" }} strokeWidth={1.75} />
            <text x={68} y={620}>live request path</text>
            <line x1={200} y1={616} x2={230} y2={616} style={{ stroke: "var(--foreground)" }} strokeWidth={1.25} />
            <text x={238} y={620}>CI/CD</text>
            <line
              x1={300}
              y1={616}
              x2={330}
              y2={616}
              style={{ stroke: "var(--muted)" }}
              strokeWidth={1.25}
              strokeDasharray="6 5"
            />
            <text x={338} y={620}>planned</text>
          </g>
        </svg>
      </div>
      <figcaption className="text-sm text-muted">
        Everything above the dashed box is live and defined in Terraform. The dashed box is the next phase.
      </figcaption>
    </figure>
  );
}
