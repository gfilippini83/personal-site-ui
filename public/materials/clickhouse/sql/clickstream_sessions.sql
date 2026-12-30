-- One row per session, built incrementally from meridian.cdc_pg_clickstream_events.
--
-- A session's events arrive over several CDC batches (~2.6 on average), and the MV only sees one
-- batch at a time. Each batch writes a partial row; AggregatingMergeTree merges the partials.
--
-- Run steps 1-3 in order on the Ingestion Service (the other two services are read-only).


-- 1. Target table ------------------------------------------------------------------

CREATE TABLE meridian.clickstream_sessions
(
    `tenant_id`        Int32,
    `session_id`       UUID,

    `session_start`    SimpleAggregateFunction(min, DateTime64(6)),
    `session_end`      SimpleAggregateFunction(max, DateTime64(6)),

    -- 0 = anonymous (Postgres NULL). max() picks up the real id when a visitor signs up mid-session.
    `user_id`          SimpleAggregateFunction(max, Int64),
    `device_type`      SimpleAggregateFunction(any, LowCardinality(String)),
    `country`          SimpleAggregateFunction(any, LowCardinality(String)),

    `entry_page`       AggregateFunction(argMin, String, DateTime64(6)),
    `exit_page`        AggregateFunction(argMax, String, DateTime64(6)),
    -- Earliest NON-EMPTY referrer: only a session's first event carries one, and client clock/send
    -- jitter means that event doesn't always have the lowest event_time.
    `landing_referrer` AggregateFunction(argMinIf, String, DateTime64(6), UInt8),

    `events`           SimpleAggregateFunction(sum, UInt64),
    `page_views`       SimpleAggregateFunction(sum, UInt64),
    `purchases`        SimpleAggregateFunction(sum, UInt64),
    `revenue`          SimpleAggregateFunction(sum, Float64),

    -- Deepest step reached, in order, within an hour:
    -- 1 page_view, 2 add_to_cart, 3 checkout_start, 4 purchase
    `funnel`           AggregateFunction(windowFunnel(3600), DateTime, UInt8, UInt8, UInt8, UInt8)
)
ENGINE = AggregatingMergeTree
ORDER BY (tenant_id, session_id);


-- 2. Materialized view ---------------------------------------------------------------

CREATE MATERIALIZED VIEW meridian.clickstream_sessions_mv
TO meridian.clickstream_sessions
AS
SELECT
    tenant_id,
    session_id,
    min(e.event_time)                                                 AS session_start,
    max(e.event_time)                                                 AS session_end,
    max(e.user_id)                                                    AS user_id,
    any(e.device_type)                                                AS device_type,
    any(e.country)                                                    AS country,
    argMinState(e.page_path, e.event_time)                            AS entry_page,
    argMaxState(e.page_path, e.event_time)                            AS exit_page,
    argMinIfState(e.referrer, e.event_time, e.referrer != '')         AS landing_referrer,
    count()                                                           AS events,
    countIf(e.event_type = 'page_view')                               AS page_views,
    countIf(e.event_type = 'purchase')                                AS purchases,
    sumIf(JSONExtractFloat(e.properties, 'revenue'), e.event_type = 'purchase') AS revenue,
    windowFunnelState(3600)(
        toDateTime(e.event_time),
        e.event_type = 'page_view',
        e.event_type = 'add_to_cart',
        e.event_type = 'checkout_start',
        e.event_type = 'purchase')                                    AS funnel
FROM meridian.cdc_pg_clickstream_events AS e
WHERE e._peerdb_is_deleted = 0
GROUP BY tenant_id, session_id;


-- 3. Backfill ------------------------------------------------------------------------
-- Unlike product_logs, overlap is NOT harmless here: a row counted by both the MV and the backfill
-- doubles events/purchases/revenue. Pause the ClickPipe, wait for it to go quiet, create the MV,
-- run this once, then resume.

INSERT INTO meridian.clickstream_sessions
SELECT
    tenant_id,
    session_id,
    min(e.event_time)                                                 AS session_start,
    max(e.event_time)                                                 AS session_end,
    max(e.user_id)                                                    AS user_id,
    any(e.device_type)                                                AS device_type,
    any(e.country)                                                    AS country,
    argMinState(e.page_path, e.event_time)                            AS entry_page,
    argMaxState(e.page_path, e.event_time)                            AS exit_page,
    argMinIfState(e.referrer, e.event_time, e.referrer != '')         AS landing_referrer,
    count()                                                           AS events,
    countIf(e.event_type = 'page_view')                               AS page_views,
    countIf(e.event_type = 'purchase')                                AS purchases,
    sumIf(JSONExtractFloat(e.properties, 'revenue'), e.event_type = 'purchase') AS revenue,
    windowFunnelState(3600)(
        toDateTime(e.event_time),
        e.event_type = 'page_view',
        e.event_type = 'add_to_cart',
        e.event_type = 'checkout_start',
        e.event_type = 'purchase')                                    AS funnel
FROM meridian.cdc_pg_clickstream_events AS e FINAL
WHERE e._peerdb_is_deleted = 0
GROUP BY tenant_id, session_id;


-- 4. Example: conversion and revenue by landing referrer for one tenant ------------------
-- Always finish the aggregation at read time (GROUP BY + -Merge): background merges may not have run.

SELECT
    if(referrer = '', '(direct)', referrer) AS landing_referrer,
    count()                                 AS sessions,
    countIf(step >= 2)                      AS reached_cart,
    countIf(step >= 3)                      AS reached_checkout,
    countIf(step = 4)                       AS completed_funnel,
    round(sum(session_revenue), 2)          AS total_revenue
FROM
(
    SELECT
        session_id,
        argMinIfMerge(s.landing_referrer) AS referrer,
        windowFunnelMerge(3600)(s.funnel) AS step,
        sum(s.revenue)                    AS session_revenue
    FROM meridian.clickstream_sessions AS s
    WHERE tenant_id = 58
    GROUP BY tenant_id, session_id
)
GROUP BY landing_referrer
ORDER BY sessions DESC;
