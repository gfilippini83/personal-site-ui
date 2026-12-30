// Metadata, sidebar links and SQL for /projects/clickhouse-pipeline/. The prose is in that page's page.tsx.

export type Material = {
  title: string;
  /** What it covers, in a line or two. */
  description: string;
  /** File in /public, or an external URL. Leave undefined to show the entry without a link. */
  href?: string;
  /** Short note after the title, e.g. "PDF, 48 pages". */
  meta?: string;
};

export const post = {
  title: "Streaming Postgres and Kafka into ClickHouse with ClickPipes",
  summary:
    "Two locked-down EC2 instances, two ClickPipes, and the tables, materialized views and test queries I built on top of them.",
  date: "2026-12-30",
  dateLabel: "December 30, 2026",
};

export const materials: { heading: string; items: Material[] }[] = [
  {
    heading: "Course and labs",
    items: [
      {
        title: "Course: OLAP vs relational databases",
        description:
          "How row and column stores work inside, who the main vendors are, and MergeTree in depth: parts, granules and pruning.",
        href: "/materials/clickhouse/course-olap-vs-relational.pdf",
        meta: "PDF, 48 pages",
      },
      {
        title: "Lab 1: OLAP vs relational, head to head",
        description:
          "ClickHouse and PostgreSQL on the same 10 million rows: ORDER BY design, PREWHERE, skip indexes and using both together.",
        href: "/materials/clickhouse/lab-1-olap-vs-relational.pdf",
        meta: "PDF, 47 pages",
      },
      {
        title: "Lab 2: Vector search",
        description: "Brute force against HNSW, quantization, filtered search, and recall against latency.",
        href: "/materials/clickhouse/lab-2-vector-search.pdf",
        meta: "PDF, 37 pages",
      },
      {
        title: "Lab 3: Geospatial analytics",
        description:
          "H3 indexes, distance and polygon queries on 86,505 real airports, then a 20-million-point scale test.",
        href: "/materials/clickhouse/lab-3-geospatial.pdf",
        meta: "PDF, 33 pages",
      },
    ],
  },
  {
    heading: "SQL from this post",
    items: [
      {
        title: "product_logs.sql",
        description: "Re-sorted log table, its view and the backfill.",
        href: "/materials/clickhouse/sql/product_logs.sql",
      },
      {
        title: "iot_telemetry_5m.sql",
        description: "Five-minute rollups of the Kafka stream.",
        href: "/materials/clickhouse/sql/iot_telemetry_5m.sql",
      },
      {
        title: "clickstream_sessions.sql",
        description: "One row per session. Written, not running yet.",
        href: "/materials/clickhouse/sql/clickstream_sessions.sql",
      },
    ],
  },
];

export const code = {
  securityGroup: `module "kafka" {
  source = "./modules/ec2"
  # ...

  # ClickPipes reaches Kafka through an SSH tunnel,
  # so Kafka's own port stays closed.
  ingress = {
    "SSH" = {
      port  = 22
      cidrs = distinct(concat(var.ssh_allowed_cidrs, var.clickpipes_cidrs))
    }
  }
}`,

  authorizedKeys: `# /home/clickpipes/.ssh/authorized_keys  (one line, wrapped here)
restrict,port-forwarding,
permitopen="127.0.0.1:9092",permitopen="localhost:9092"
ssh-ed25519 <public key from ClickPipes>`,

  cdcTable: `-- Created by the Postgres ClickPipe
CREATE TABLE meridian.cdc_pg_product_logs
(
    \`id\`                 Int64,
    \`log_id\`             UUID,
    \`tenant_id\`          Int32,
    \`event_time\`         DateTime64(6),
    \`service\`            String,
    \`level\`              String,
    \`trace_id\`           String,
    \`attributes\`         String,     -- jsonb in Postgres
    -- ... 8 more source columns
    \`_peerdb_synced_at\`  DateTime64(9) DEFAULT now64(),
    \`_peerdb_is_deleted\` UInt8,
    \`_peerdb_version\`    UInt64
)
ENGINE = ReplacingMergeTree(_peerdb_version)
ORDER BY id;`,

  kafkaTable: `-- Created by the Kafka ClickPipe, with the sort key, partition and TTL I chose
CREATE TABLE meridian.iot_telemetry
(
    \`device_type\`   String,
    \`event_time\`    DateTime,
    \`tenant_id\`     Int32,
    \`device_id\`     String,
    \`temperature_c\` Float32,
    \`metrics\`       String,          -- JSON, different fields per device type
    \`received_at\`   DateTime
    -- ... 8 more columns
)
ENGINE = MergeTree
PARTITION BY toDate(event_time)
PRIMARY KEY (device_type, toStartOfHour(event_time), tenant_id, device_id)
ORDER BY    (device_type, toStartOfHour(event_time), tenant_id, device_id, event_time)
TTL received_at + INTERVAL 7 DAY;`,

  logsTable: `CREATE TABLE meridian.product_logs
(
    \`id\`         Int64         CODEC(T64, ZSTD(1)),
    \`event_time\` DateTime64(6) CODEC(Delta, ZSTD(1)),
    \`service\`    LowCardinality(String),
    \`level\`      LowCardinality(String),
    \`trace_id\`   String        CODEC(ZSTD(1)),
    \`attributes\` String        CODEC(ZSTD(3)),
    -- ... the other columns, same idea

    INDEX idx_trace_id   trace_id   TYPE bloom_filter(0.01) GRANULARITY 1,
    INDEX idx_attributes attributes TYPE text(tokenizer = splitByNonAlpha)
)
ENGINE = ReplacingMergeTree(_peerdb_version, _peerdb_is_deleted)
PRIMARY KEY (toStartOfHour(event_time), service, level, status_code)
ORDER BY    (toStartOfHour(event_time), service, level, status_code,
             event_time, environment, id);

-- From now on, copy every insert into the re-sorted table
-- (the real view lists each column)
CREATE MATERIALIZED VIEW meridian.product_logs_mv
TO meridian.product_logs
AS SELECT * FROM meridian.cdc_pg_product_logs;

-- Then bring over what was already there
INSERT INTO meridian.product_logs
SELECT * FROM meridian.cdc_pg_product_logs;`,

  rollup: `CREATE TABLE meridian.iot_telemetry_5m
(
    \`tenant_id\`    Int32,
    \`device_type\`  LowCardinality(String),
    \`device_id\`    String,
    \`window_start\` DateTime,

    \`event_count\`  SimpleAggregateFunction(sum, UInt64),
    \`avg_temp\`     AggregateFunction(avg, Nullable(Float32)),
    \`avg_co2_ppm\`  AggregateFunction(avg, Nullable(Float32)),
    \`max_co2_ppm\`  SimpleAggregateFunction(max, Nullable(Float32))
    -- ... 18 more columns
)
ENGINE = AggregatingMergeTree
PARTITION BY toYYYYMM(window_start)
ORDER BY (tenant_id, device_type, device_id, window_start)
TTL window_start + INTERVAL 90 DAY;

CREATE MATERIALIZED VIEW meridian.iot_telemetry_mv
TO meridian.iot_telemetry_5m
AS SELECT
    tenant_id, device_type, device_id,
    toStartOfFiveMinutes(event_time) AS window_start,
    count() AS event_count,
    avgState(if(device_type = 'power_meter', NULL, temperature_c))   AS avg_temp,
    avgState(JSONExtract(metrics, 'co2_ppm', 'Nullable(Float32)'))   AS avg_co2_ppm,
    max(JSONExtract(metrics, 'co2_ppm', 'Nullable(Float32)'))        AS max_co2_ppm
    -- ... 18 more columns
FROM meridian.iot_telemetry
GROUP BY tenant_id, device_type, device_id, window_start;`,

  errorsQuery: `SELECT
    status_code,
    count() AS errors,
    round(quantile(0.99)(duration_ms)) AS p99_ms
FROM meridian.product_logs FINAL
WHERE event_time >= '2026-12-22 00:00:00'
  AND event_time <  '2026-12-22 01:00:00'
  AND service = 'auth'
  AND level = 'ERROR'
GROUP BY status_code
ORDER BY errors DESC;`,

  explain: `EXPLAIN indexes = 1
SELECT * FROM meridian.product_logs
WHERE trace_id = '0ba25b1087154c06b31cdb9d815ec1ce';

-- PrimaryKey          Granules: 481/481   the sort key can't help here
-- Skip: idx_trace_id  Granules: 8/481     the bloom filter can`,

  rollupQuery: `SELECT
    window_start,
    sum(event_count)              AS readings,
    round(avgMerge(avg_co2_ppm))  AS avg_co2,
    max(max_co2_ppm)              AS max_co2
FROM meridian.iot_telemetry_5m
WHERE tenant_id = 1
  AND device_type = 'air_quality'
  AND window_start >= '2026-12-23 23:00:00'
  AND window_start <  '2026-12-24 00:00:00'
GROUP BY window_start
ORDER BY window_start;`,

  tokenQuery: `SELECT * FROM meridian.product_logs
-- the index skips granules, then the second condition checks exactly
WHERE hasAllTokens(attributes, 'kafka')
  AND JSONExtractString(attributes, 'dependency') = 'kafka';`,
};
