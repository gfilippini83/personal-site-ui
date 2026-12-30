-- Five-minute rollups of meridian.iot_telemetry (filled by the Kafka ClickPipe), kept for 90 days.
-- Run steps 1 and 2 in order. The view only sees rows inserted after it exists.


-- 1. Target table ------------------------------------------------------------------

CREATE TABLE meridian.iot_telemetry_5m
(
    `tenant_id`       Int32,
    `device_type`     LowCardinality(String),
    `device_id`       String,
    `window_start`    DateTime,

    `lat`             SimpleAggregateFunction(any, Float32),
    `lon`             SimpleAggregateFunction(any, Float32),
    `event_count`     SimpleAggregateFunction(sum, UInt64),

    `avg_temp`        AggregateFunction(avg, Nullable(Float32)),
    `min_temp`        SimpleAggregateFunction(min, Nullable(Float32)),
    `max_temp`        SimpleAggregateFunction(max, Nullable(Float32)),
    `avg_humidity`    AggregateFunction(avg, Nullable(Float32)),
    `min_battery`     SimpleAggregateFunction(min, Nullable(Float32)),

    -- thermostat
    `avg_setpoint_c`  AggregateFunction(avg, Nullable(Float32)),
    `last_hvac_mode`  AggregateFunction(argMax, Nullable(String), DateTime),
    -- air_quality
    `avg_pm25`        AggregateFunction(avg, Nullable(Float32)),
    `max_pm25`        SimpleAggregateFunction(max, Nullable(Float32)),
    `avg_co2_ppm`     AggregateFunction(avg, Nullable(Float32)),
    `max_co2_ppm`     SimpleAggregateFunction(max, Nullable(Float32)),
    `avg_voc_index`   AggregateFunction(avg, Nullable(Float32)),
    -- power_meter
    `avg_voltage_v`   AggregateFunction(avg, Nullable(Float32)),
    `avg_current_a`   AggregateFunction(avg, Nullable(Float32)),
    `avg_power_kw`    AggregateFunction(avg, Nullable(Float32)),
    `max_power_kw`    SimpleAggregateFunction(max, Nullable(Float32)),
    `min_energy_kwh`  SimpleAggregateFunction(min, Nullable(Float64)),
    `max_energy_kwh`  SimpleAggregateFunction(max, Nullable(Float64)),
    -- cold_chain
    `door_open_count` SimpleAggregateFunction(sum, UInt64)
)
ENGINE = AggregatingMergeTree  -- Cloud makes this Shared*
PARTITION BY toYYYYMM(window_start)
ORDER BY (tenant_id, device_type, device_id, window_start)
TTL window_start + INTERVAL 90 DAY;


-- 2. Materialized view ---------------------------------------------------------------
-- Power meters report no temperature, humidity or battery. Those columns are not Nullable in the
-- landing table, so the missing values arrive as 0 and have to be turned back into NULL here.

CREATE MATERIALIZED VIEW meridian.iot_telemetry_mv
TO meridian.iot_telemetry_5m
AS
SELECT
    tenant_id,
    device_type,
    device_id,
    toStartOfFiveMinutes(event_time)                                      AS window_start,

    any(lat)                                                              AS lat,
    any(lon)                                                              AS lon,
    count()                                                               AS event_count,

    avgState(if(device_type = 'power_meter', NULL, temperature_c))        AS avg_temp,
    min(if(device_type = 'power_meter', NULL, temperature_c))             AS min_temp,
    max(if(device_type = 'power_meter', NULL, temperature_c))             AS max_temp,
    avgState(if(device_type = 'power_meter', NULL, humidity_pct))         AS avg_humidity,
    min(if(device_type = 'power_meter', NULL, battery_pct))               AS min_battery,

    avgState(JSONExtract(metrics, 'setpoint_c', 'Nullable(Float32)'))     AS avg_setpoint_c,
    argMaxState(JSONExtract(metrics, 'hvac_mode', 'Nullable(String)'), event_time) AS last_hvac_mode,

    avgState(JSONExtract(metrics, 'pm25', 'Nullable(Float32)'))           AS avg_pm25,
    max(JSONExtract(metrics, 'pm25', 'Nullable(Float32)'))                AS max_pm25,
    avgState(JSONExtract(metrics, 'co2_ppm', 'Nullable(Float32)'))        AS avg_co2_ppm,
    max(JSONExtract(metrics, 'co2_ppm', 'Nullable(Float32)'))             AS max_co2_ppm,
    avgState(JSONExtract(metrics, 'voc_index', 'Nullable(Float32)'))      AS avg_voc_index,

    avgState(JSONExtract(metrics, 'voltage_v', 'Nullable(Float32)'))      AS avg_voltage_v,
    avgState(JSONExtract(metrics, 'current_a', 'Nullable(Float32)'))      AS avg_current_a,
    avgState(JSONExtract(metrics, 'power_kw', 'Nullable(Float32)'))       AS avg_power_kw,
    max(JSONExtract(metrics, 'power_kw', 'Nullable(Float32)'))            AS max_power_kw,
    min(JSONExtract(metrics, 'energy_kwh', 'Nullable(Float64)'))          AS min_energy_kwh,
    max(JSONExtract(metrics, 'energy_kwh', 'Nullable(Float64)'))          AS max_energy_kwh,

    countIf(JSONExtractBool(metrics, 'door_open'))                        AS door_open_count
FROM meridian.iot_telemetry
GROUP BY tenant_id, device_type, device_id, window_start;


-- 3. Read it back --------------------------------------------------------------------
-- Finish the aggregation at read time: GROUP BY, with -Merge on the AggregateFunction columns.

SELECT
    window_start,
    sum(event_count)               AS readings,
    round(avgMerge(avg_co2_ppm))   AS avg_co2,
    max(max_co2_ppm)               AS max_co2
FROM meridian.iot_telemetry_5m
WHERE tenant_id = 1
  AND device_type = 'air_quality'
  AND window_start >= '2026-12-23 23:00:00'
  AND window_start <  '2026-12-24 00:00:00'
GROUP BY window_start
ORDER BY window_start;
