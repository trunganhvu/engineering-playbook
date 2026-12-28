# Distributed Primitives, Storage & Recovery

[<- Back to System Design](./README.md) | [Master Index](../README.md)

Reference guide for distributed coordination building blocks, database storage engines, concurrency/isolation levels, cache internals, object/block/file storage, and cloud disaster recovery.

## 1. Distributed Unique ID Generators

| Strategy | Size / Sortable | Coordination | Tradeoffs |
|---|---|---|---|
| **DB `AUTO_INCREMENT` / Sequence** | 64-bit, monotonic | Central DB | Single write bottleneck; exposes business volume if public |
| **UUID v4** | 128-bit, random | None | Zero coordination; poor B-Tree index locality (page splits & bloat) |
| **UUID v7 / ULID** | 128-bit, time-ordered | None | Great B-Tree locality, globally unique, URL-safe (ULID) |
| **Snowflake-style** | 64-bit, ~k-sorted | Minimal worker ID | `1` sign + `41` ms timestamp + `10` node + `12` seq (4096 IDs/ms/node); watch clock drift |

## 2. Distributed Locks, Failure Detection & Consensus

- **Distributed Lock use cases**: Efficiency (avoid duplicate cron/job work) vs **correctness** (prevent conflicting writes). For correctness, pair locks with **fencing tokens** (monotonically increasing token checked by storage) because GC pauses or network delays can expire a client's lease mid-write.
- **Implementations**: **etcd / ZooKeeper** (Raft/ZAB consensus, ephemeral leases — strong safety) vs **Redis `SET key token NX PX ttl`** (simple, fast single-instance lock; multi-node Redlock relies on wall-clock assumptions and requires care under pauses).
- **Failure detection**: Fixed **heartbeats** + timeout (simple, false positives during spikes), **Phi Accrual** (adaptive suspicion probability based on jitter history), and **Gossip protocols** (decentralized peer-to-peer membership dissemination across large clusters).
- **Consensus (Raft / Paxos)**: Elects one leader via majority quorum (`2F + 1` nodes tolerate `F` failures), replicates an ordered log; prevents split-brain writes during network partitions.

## 3. Delivery Semantics, Event Sourcing & CQRS

| Semantic | Mechanism | Real-World Reality |
|---|---|---|
| **At-most-once** | Fire-and-forget (commit offset before work) | Possible message loss; zero duplicates |
| **At-least-once** | Ack after processing; retry on failure | Zero loss under healthy quorum; **must make consumers idempotent** |
| **Effectively-once** | At-least-once + transactional outbox / idempotent sink / Kafka transactions | Achievable inside bounded boundaries; true end-to-end across external HTTP APIs is impossible without dedup keys |

- **Event Sourcing**: Store immutable domain events (`OrderCreated`, `PaymentCaptured`) as the source of truth rather than overwriting current row state; enables audit trails, temporal queries, and replay, at the cost of schema evolution complexity and snapshots.
- **CQRS (Command Query Responsibility Segregation)**: Separate write models (normalized/event-sourced) from read projections (denormalized views in Postgres/Elasticsearch/Redis). Accept **eventual consistency** between write commit and read view lag.

## 4. Storage Engine Internals: B-Tree vs LSM-Tree

| Dimension | B-Tree / B+Tree | LSM-Tree (Log-Structured Merge) |
|---|---|---|
| **Examples** | PostgreSQL, MySQL InnoDB, Oracle | RocksDB, Cassandra, ScyllaDB, LevelDB |
| **Write path** | Update page in-place (buffered + WAL) | Append WAL + in-memory MemTable -> flush immutable SSTables -> background compaction |
| **Read path** | `O(log N)` balanced tree traversal | Check MemTable -> Bloom filters -> SSTable levels (read amplification) |
| **Sweet spot** | Balanced OLTP reads/writes, range scans | Heavy random/sequential write ingestion |
| **Watch-out** | Random write I/O & page fragmentation | Compaction CPU/IO spikes, space amplification |

## 5. Concurrency Control & SQL Isolation Levels

- **Pessimistic locking** (`SELECT ... FOR UPDATE`): Holds locks before modifying; best when contention is high and rollback is expensive (risk: deadlocks, lower throughput).
- **Optimistic locking** (`version` column check on `UPDATE ... WHERE version = ?`): No long locks; retries on conflict; best for low-contention read-heavy workflows.

| Isolation Level | Dirty Read | Non-Repeatable Read | Phantom Read | Notes |
|---|---|---|---|---|
| **Read Uncommitted** | Possible | Possible | Possible | Rarely used |
| **Read Committed** | Prevented | Possible | Possible | Default in PostgreSQL, Oracle, SQL Server |
| **Repeatable Read** | Prevented | Prevented | Possible* | Default in MySQL InnoDB (gap locks prevent phantoms); PostgreSQL uses Snapshot Isolation (watch write skew) |
| **Serializable** | Prevented | Prevented | Prevented | Strongest correctness; higher abort/retry or locking overhead |

## 6. Storage Tiers, Object Stores & Specialized DBs

- **Block** (EBS/NVMe volumes — low-latency raw disks for DBs), **File** (EFS/NFS — shared POSIX filesystem), **Object** (S3/GCS/R2 — HTTP API, flat namespace + metadata, massive durability).
- **Large S3 uploads**: Use **multipart upload** with **presigned URLs** so clients upload chunks directly to object storage in parallel, avoiding app-server memory/bandwidth bottlenecks.
- **Durability — Replication vs Erasure Coding**: `3x` replication costs `200%` storage overhead (simple, fast recovery); **Erasure Coding** (e.g., Reed-Solomon `k + m` shards) achieves equivalent durability at ~`25–50%` overhead with higher CPU cost on rebuilds.
- **Specialized Databases**: **TSDB** (Prometheus, TimescaleDB, InfluxDB — time-partitioned compression & rollups for metrics/IoT) and **Serverless DBs** (decoupled compute/storage, scale-to-zero, branching — watch cold starts and connection limits).

## 7. Caching Deep-Dive & Redis Internals

- **Eviction policies**: **LRU** (Least Recently Used — simple, hurt by one-off scans), **LFU** (Least Frequently Used — keeps long-term hot keys, slow to adapt), **FIFO** (insertion order), **ARC / W-TinyLFU** (hybrid recency + frequency, high hit rate in modern caches like Caffeine).
- **Redis vs Memcached**: Memcached is multi-threaded simple KV cache (no persistence, small string values). **Redis** is predominantly single-threaded command execution (event loop + I/O threads, zero lock contention, in-memory C structures) supporting rich types (Hashes, Sorted Sets, Streams, HyperLogLog, Bitmaps), pub/sub, Lua scripts, and persistence.
- **Redis Persistence & Big Keys**: **RDB** (point-in-time fork snapshot — compact, loses recent writes since last dump) vs **AOF** (append-only command log — durable per `fsync`, larger & slower replay; commonly combined). Avoid **Big Keys** (huge sets/hashes/strings > MBs) because deletion, serialization, or `KEYS *` stalls the single event loop.

## 8. Cloud Disaster Recovery (RTO vs RPO)

| Strategy | RPO (Data Loss) | RTO (Downtime) | Relative Cost | Mechanism |
|---|---|---|---|---|
| **Backup & Restore** | Hours | Hours–Days | `$` | Periodic snapshots restored in secondary region on demand |
| **Pilot Light** | Minutes | Tens of min | `$$` | Core DB replicated warm; compute kept off until failover |
| **Warm Standby** | Seconds–Min | Minutes | `$$$` | Scaled-down copy always running; scale up on failover |
| **Active-Active (Multi-Region)** | Near-zero | Seconds / Zero | `$$$$` | Live traffic served across multiple regions simultaneously |

- **FinOps reminders**: Eliminate idle compute/unattached volumes, right-size instances, use Spot/Reserved capacity for predictable workloads, attach VPC Gateway Endpoints for S3/DynamoDB to cut NAT egress bills, and monitor cross-AZ data transfer charges.

## Cross-References

- [Fundamentals & Scaling](./fundamentals-and-scaling.md)
- [03 — Database: RDBMS & SQL](../03-database/rdbms-sql.md) & [NoSQL & Search](../03-database/nosql-and-search.md)
- [07 — Data Ecosystem: Ingestion, Streaming & Processing](../07-data-ecosystem/ingestion-streaming-processing.md)
