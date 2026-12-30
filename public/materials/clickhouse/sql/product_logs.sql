-- Optimized copy of meridian.cdc_pg_product_logs, fed by a materialized view.
--
-- Run the three steps in order. Creating the MV before the backfill is deliberate:
-- rows that land in both (via the MV and via the backfill) share the same sort key
-- and _peerdb_version, so ReplacingMergeTree collapses them. Nothing is lost or doubled.


-- 1. Target table ------------------------------------------------------------------

CREATE TABLE meridian.product_logs
(
    `id`                 Int64                    CODEC(T64, ZSTD(1)),
    `log_id`             UUID,                                          -- random: no codec helps
    `tenant_id`          Int32                    CODEC(T64, ZSTD(1)),
    `event_time`         DateTime64(6)            CODEC(Delta, ZSTD(1)),
    `received_at`        DateTime64(6)            CODEC(Delta, ZSTD(1)),
    `service`            LowCardinality(String),
    `host`               LowCardinality(String),                        -- <service>-1..6
    `environment`        LowCardinality(String),
    `level`              LowCardinality(String),
    `message`            String                   CODEC(ZSTD(3)),
    `trace_id`           String                   CODEC(ZSTD(1)),
    `http_method`        LowCardinality(String),
    `http_path`          String                   CODEC(ZSTD(1)),       -- ~15k distinct (ids in path)
    `status_code`        Int16                    CODEC(T64, ZSTD(1)),
    `duration_ms`        Float32                  CODEC(ZSTD(1)),
    `attributes`         String                   CODEC(ZSTD(3)),
    `_peerdb_synced_at`  DateTime64(9) DEFAULT now64() CODEC(Delta, ZSTD(1)),
    `_peerdb_is_deleted` UInt8,
    `_peerdb_version`    UInt64                   CODEC(T64, ZSTD(1)),

    -- Needle lookups by trace id: the one index here that clearly pays off on this data.
    INDEX idx_trace_id   trace_id   TYPE bloom_filter(0.01) GRANULARITY 1,

    -- Token search in the JSON blob, e.g. searchAny(attributes, ['E_OOM']) or hasToken(attributes, 'OOM').
    -- error_code/dependency only appear on ERROR rows, which the sort key clusters together,
    -- so this can skip the non-ERROR granules. On older versions without the text index, use:
    --   INDEX idx_attributes attributes TYPE tokenbf_v1(32768, 3, 0) GRANULARITY 1
    INDEX idx_attributes attributes TYPE text(tokenizer = splitByNonAlpha) GRANULARITY 1

    -- Not needed while `level` is in the sort key (the primary index already prunes on it).
    -- If you take level out of ORDER BY, it still won't skip much: ERROR is ~1% of rows,
    -- so nearly every 8192-row granule contains at least one.
    -- , INDEX idx_level level TYPE set(10) GRANULARITY 1
)
ENGINE = ReplacingMergeTree(_peerdb_version, _peerdb_is_deleted)  -- Cloud makes this Shared*
PRIMARY KEY (toStartOfHour(event_time), service, level, status_code)
ORDER BY    (toStartOfHour(event_time), service, level, status_code, event_time, environment, id);


-- 2. Materialized view: copies every new insert into the base table ------------------

CREATE MATERIALIZED VIEW meridian.product_logs_mv
TO meridian.product_logs
AS
SELECT
    id,
    log_id,
    tenant_id,
    event_time,
    received_at,
    service,
    host,
    environment,
    level,
    message,
    trace_id,
    http_method,
    http_path,
    status_code,
    duration_ms,
    attributes,
    _peerdb_synced_at,
    _peerdb_is_deleted,
    _peerdb_version
FROM meridian.cdc_pg_product_logs;


-- 3. Backfill the rows that existed before the MV ------------------------------------
-- (Don't use POPULATE on the MV: it misses rows inserted while it runs.)
-- For a big table, run this in chunks, adding e.g.
--   WHERE event_time >= '2026-12-01' AND event_time < '2026-12-02'

INSERT INTO meridian.product_logs
SELECT
    id, log_id, tenant_id, event_time, received_at, service, host, environment, level,
    message, trace_id, http_method, http_path, status_code, duration_ms, attributes,
    _peerdb_synced_at, _peerdb_is_deleted, _peerdb_version
FROM meridian.cdc_pg_product_logs;


-- Afterwards: compare compression per column ----------------------------------------

-- SELECT
--     table,
--     name,
--     formatReadableSize(sum(data_compressed_bytes))   AS compressed,
--     formatReadableSize(sum(data_uncompressed_bytes)) AS uncompressed,
--     round(sum(data_uncompressed_bytes) / sum(data_compressed_bytes), 1) AS ratio
-- FROM system.columns
-- WHERE database = 'meridian' AND table IN ('cdc_pg_product_logs', 'product_logs')
-- GROUP BY table, name
-- ORDER BY name, table;
