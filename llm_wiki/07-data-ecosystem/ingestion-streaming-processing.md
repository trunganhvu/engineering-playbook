# Data Ingestion, Streaming & Processing

> Practical guide to ETL vs ELT, batch vs streaming, Change Data Capture (CDC), message brokers (Kafka vs RabbitMQ), and distributed compute engines (Spark vs Flink).

[Domain Index](./README.md) | [Master Index](../README.md)

## ETL vs ELT & Batch vs Streaming

| Pattern | Flow | Best For | Tradeoffs |
|---|---|---|---|
| **ETL** | Extract -> Transform (outside target) -> Load | Strict PII redaction before landing, legacy targets | Transform tier becomes bottleneck as volume grows |
| **ELT** | Extract -> Load raw -> Transform in-warehouse/lakehouse | Cloud warehouses/lakehouses (Snowflake, BigQuery, dbt) | Raw PII lands in storage unless masked/tokenized |
| **Batch** | Bounded datasets on cron/event schedules | Daily billing, model retraining, heavy joins | Higher end-to-end latency; simpler backfill & cost control |
| **Micro-Batch** | Small periodic intervals (seconds–minutes) | Near-real-time dashboards via Spark Structured Streaming | Latency floor tied to trigger interval |
| **True Streaming** | Event-at-a-time stateful processing | Fraud detection, real-time alerting, CDC sync | Harder state recovery, watermarks, and out-of-order handling |

## Change Data Capture (CDC)

- **Log-Based CDC (Debezium + Kafka Connect)**: Reads database transaction logs (PostgreSQL WAL, MySQL binlog) with minimal source load, capturing `INSERT`, `UPDATE`, `DELETE`, and schema changes in exact commit order.
- **Query-Based Polling**: Queries `updated_at > last_seen`; misses hard deletes and puts read load on OLTP indexes.
- **Outbox Pattern**: Application writes domain state and an `outbox` event row inside the same local ACID transaction; CDC tails the outbox table to publish reliably without 2PC.

## Message Brokers: Kafka vs RabbitMQ

Synthesizing [KafkaVsRabbitMQ.md](../../labs/architecture/microservices/KafkaVsRabbitMQ.md) with distributed systems guarantees:

| Dimension | Apache Kafka | RabbitMQ |
|---|---|---|
| **Architecture** | Distributed append-only commit log | Smart broker, AMQP exchanges & queues |
| **Message Retention** | Time/size retention (`log.retention.hours`), replayable | Removed once acknowledged by consumer |
| **Routing & Protocol** | Topic + partition key hashing | Complex AMQP routing (direct, topic, fanout, headers) |
| **Throughput & Scale** | Very high (sequential disk I/O, zero-copy, horizontal partitions) | Moderate; lightweight for task queues and RPC |
| **Ordering Guarantee** | Strict order per partition | Per-queue FIFO (broken by multiple competing consumers or redeliveries) |
| **Best Use Cases** | Event streaming, CDC, telemetry, analytics ingestion, replay | Task queues, complex routing, per-message priority/TTL |

### Kafka Partitioning & Consumer Group Mechanics

- **Concurrency Ceiling**: Within a consumer group, at most one consumer instance can read a given partition at a time (`max_parallelism == num_partitions`).
- **Delivery Semantics**:
  - *At-most-once*: Commit offset before processing (fast, risks loss).
  - *At-least-once*: Commit offset after processing (standard; requires idempotent consumers).
  - *Exactly-once (EOS)*: Idempotent producer (`enable.idempotence=true`) + transactional read-process-write inside Kafka.
- **Kafka Producer, Partitioning & RabbitMQ Reliability**:
  - *Kafka*: Tune producer `acks=all`, `retries`, `linger.ms`/batching, and avoid **dual-write** (DB + Kafka without Transactional Outbox); track **consumer group rebalance & liveness** (`session.timeout.ms`, `max.poll.interval.ms`, cooperative sticky assignor) and size partitions for lag/long-running tasks.
  - *RabbitMQ*: Set consumer **manual `ack`**, bounded **`prefetch` (QoS)** to prevent one slow worker from hoarding messages, and route poisoned/expired messages through a **Dead-Letter Exchange (DLX)** with delayed retry queues.

```yaml
# Minimal Debezium PostgreSQL CDC Connector config (Kafka Connect REST payload)
name: pg-orders-cdc
config:
  connector.class: io.debezium.connector.postgresql.PostgresConnector
  database.hostname: postgres
  database.port: "5432"
  database.dbname: app_db
  topic.prefix: prod
  table.include.list: public.orders,public.outbox_events
  plugin.name: pgoutput
  slot.name: debezium_orders_slot
```

## Distributed Processing: Apache Spark vs Apache Flink

| Dimension | Apache Spark | Apache Flink |
|---|---|---|
| **Execution Engine** | Batch & micro-batch (Structured Streaming) | Native true streaming (bounded batch as special case) |
| **Latency** | Hundreds of ms to minutes | Sub-second (low tens of ms) |
| **State & Checkpointing** | Micro-batch state store (RocksDB option) | Chandy-Lamport distributed snapshots + RocksDB incremental state |
| **Windowing & Watermarks** | Tumbling/sliding/session with watermarks | Rich event-time, session, CEP, custom triggers/timers |
| **Sweet Spot** | Large-scale ETL, ML feature backfill, lakehouse compaction | Real-time fraud, stateful stream joins, low-latency pipelines |

For JVM single-service or scheduled batch ingestion (CSV/flat-file to SQL), see [spring-batch](../../labs/frameworks/spring-boot/spring-boot-all/spring-batch/) (`Job` -> `Step` -> `ItemReader` / `ItemProcessor` / `ItemWriter` chunks).

## Best Practices & Common Pitfalls

- **Best Practice**: Choose partition keys carefully in Kafka (e.g., `customer_id` or `order_id`) to preserve entity ordering without creating hot partitions.
- **Best Practice**: Enforce schema contracts at ingestion (Avro/Protobuf + Schema Registry) with backward/full compatibility checks.
- **Pitfall — Consumer Rebalance Storms**: Heavy synchronous processing inside a Kafka poll loop exceeds `max.poll.interval.ms`, kicking the consumer out of the group repeatedly.
- **Pitfall — Unbounded CDC Replication Slots**: Leaving a stopped Debezium connector's PostgreSQL replication slot active prevents WAL cleanup and fills primary disk.
- **Pitfall — Non-Idempotent Sinks**: At-least-once streaming jobs without `MERGE`/upsert keys or deduplication produce duplicate rows on restart.

## Cross-References

- [Storage, Lakehouse & Orchestration](./storage-lakehouse-orchestration.md)
- [RDBMS & SQL Internals](../03-database/rdbms-sql.md)
- [12 — System Design: Architecture & Cloud Patterns](../12-system-design/architecture-and-cloud-patterns.md)
