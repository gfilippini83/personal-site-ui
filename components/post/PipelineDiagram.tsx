// Static diagram for /projects/clickhouse-pipeline/. Pure SVG; colours follow light/dark mode.

function Box({ x, y, w, h, title, lines, tone = "accent", dashed = false }: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines: string[];
  tone?: "accent" | "foreground" | "muted";
  dashed?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        style={{ fill: "var(--card)", stroke: `var(--${tone})` }}
        strokeWidth={1.5}
        strokeDasharray={dashed ? "6 5" : undefined}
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

function Arrow({ d, label, lx, ly, dashed = false }: { d: string; label?: string; lx?: number; ly?: number; dashed?: boolean }) {
  return (
    <g>
      <path
        d={d}
        fill="none"
        style={{ stroke: dashed ? "var(--muted)" : "var(--accent)" }}
        strokeWidth={1.5}
        strokeDasharray={dashed ? "6 5" : undefined}
        markerEnd="url(#pipe-arrow)"
      />
      {label && (
        <text x={lx} y={ly} fontSize={11} textAnchor="middle" style={{ fill: "var(--muted)" }}>
          {label}
        </text>
      )}
    </g>
  );
}

export function PipelineDiagram() {
  return (
    <figure className="space-y-2">
      <div className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:var(--line)_transparent] rounded-xl border border-line bg-card/40 p-2" tabIndex={0} aria-label="Pipeline diagram">
        <svg
          viewBox="0 0 1010 470"
          role="img"
          aria-labelledby="pipe-title pipe-desc"
          className="h-auto w-full min-w-[760px] font-sans"
        >
          <title id="pipe-title">Postgres and Kafka on EC2 to ClickHouse Cloud</title>
          <desc id="pipe-desc">
            Two EC2 instances, one running Postgres and one running Kafka, accept SSH only from the ClickPipes addresses
            and my own. A Postgres CDC ClickPipe fills three landing tables. A Kafka ClickPipe fills iot_telemetry.
            Materialized views then fill product_logs and iot_telemetry_5m. A clickstream_sessions view is planned.
          </desc>
          <defs>
            <marker id="pipe-arrow" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
              <path d="M0 0 L10 5 L0 10 z" style={{ fill: "var(--accent)" }} />
            </marker>
          </defs>

          <rect x={12} y={44} width={236} height={408} rx={14} fill="none" style={{ stroke: "var(--muted)" }} strokeDasharray="4 6" />
          <text x={26} y={30} fontSize={13} fontWeight={600} style={{ fill: "var(--foreground)" }}>
            My AWS account
          </text>
          <text x={26} y={68} fontSize={11} style={{ fill: "var(--muted)" }}>
            Security groups: port 22 only, from
          </text>
          <text x={26} y={84} fontSize={11} style={{ fill: "var(--muted)" }}>
            ClickPipes IPs and my own address
          </text>

          <rect x={318} y={44} width={680} height={408} rx={14} fill="none" style={{ stroke: "var(--line)" }} />
          <text x={332} y={30} fontSize={13} fontWeight={600} style={{ fill: "var(--foreground)" }}>
            ClickHouse Cloud
          </text>

          <Box x={28} y={104} w={204} h={104} tone="foreground" title="EC2: Postgres 16" lines={["wal_level = logical", "listens on 127.0.0.1:5432", "3 event tables"]} />
          <Box x={28} y={320} w={204} h={104} tone="foreground" title="EC2: Kafka 4.3" lines={["TLS + SCRAM, read-only user", "listens on 127.0.0.1:9092", "topic: iot_telemetry"]} />

          <Box x={334} y={104} w={176} h={104} title="ClickPipe: CDC" lines={["reads the publication", "batch every 60 s", "or 100,000 rows"]} />
          <Box x={334} y={320} w={176} h={104} title="ClickPipe: Kafka" lines={["JSONEachRow", "exactly-once on", "continuous"]} />

          <Box x={556} y={104} w={194} h={104} title="Landing tables" lines={["cdc_pg_product_logs", "cdc_pg_iot_telemetry", "cdc_pg_clickstream_events"]} />
          <Box x={556} y={320} w={194} h={104} title="iot_telemetry" lines={["MergeTree", "daily partitions", "kept 7 days"]} />

          <Box x={796} y={76} w={188} h={84} title="product_logs" lines={["re-sorted by hour, service,", "level; two skip indexes"]} />
          <Box x={796} y={184} w={188} h={84} tone="muted" dashed title="clickstream_sessions" lines={["one row per session", "next up"]} />
          <Box x={796} y={330} w={188} h={84} title="iot_telemetry_5m" lines={["5-minute rollups", "kept 90 days"]} />

          <Arrow d="M232 156 H332" label="SSH tunnel" lx={283} ly={148} />
          <Arrow d="M232 372 H332" label="SSH tunnel" lx={283} ly={364} />
          <Arrow d="M510 156 H554" />
          <Arrow d="M510 372 H554" />
          <Arrow d="M750 138 H773 V118 H794" label="MV" lx={773} ly={110} />
          <Arrow d="M750 178 H773 V226 H794" label="MV" lx={773} ly={244} dashed />
          <Arrow d="M750 372 H794" label="MV" lx={773} ly={364} />
        </svg>
      </div>
      <figcaption className="text-sm text-muted">
        Data flows left to right. ClickPipes opens the SSH connections, so nothing on my side listens publicly except port
        22. MV is a materialized view; the dashed one isn&apos;t running yet.
      </figcaption>
    </figure>
  );
}
