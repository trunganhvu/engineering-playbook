# Fundamentals & Scaling

[<- Back to System Design](./README.md) | [Master Index](../README.md)

Core building blocks for designing reliable, horizontally scalable backend systems—from requirements and back-of-the-envelope estimates to caching, data partitioning, consistency tradeoffs, and traffic protection.

## 1. Requirements & Capacity Estimation

Always separate **functional requirements** (user-facing APIs, workflows) from **non-functional requirements** (latency p99, availability target, durability, consistency model, read/write ratio).

| Metric | Quick Rule of Thumb | Why It Matters |
|---|---|---|
| Seconds per day | `86,400` (~`10^5` for rough estimates) | `1M req/day ≈ 12 RPS avg` (`~60-120 RPS peak` at 5x–10x) |
| Availability ("nines") | `99.9%` ≈ `8.76 h/yr`; `99.99%` ≈ `52.6 min/yr` | Drives Multi-AZ vs Multi-Region failover cost |
| Read latency order | L1/RAM (`ns`–`us`) << SSD (`~0.1 ms`) << same-AZ net (`~0.5 ms`) << cross-region (`50–150 ms`) | Guides cache placement and fan-out budgets |
| Cache sizing (80/20 rule) | Hot working set ≈ `20%` of daily reads | Avoids over-provisioning expensive Redis memory |

## 2. Edge, Traffic Routing & Load Balancing

| Layer | Component | Key Behavior & Tradeoffs |
|---|---|---|
| **DNS** | GeoDNS / latency-based routing | Routes users to closest region; subject to client DNS TTL caching |
| **CDN / Edge** | Edge cache + TLS termination + WAF | Serves static/cacheable responses near users; cuts origin egress and latency |
| **L4 Load Balancer** | TCP/UDP packet/connection forwarder | Very high throughput, minimal CPU overhead; cannot inspect HTTP headers/paths |
| **L7 Load Balancer** | HTTP/gRPC reverse proxy | Path/header routing, sticky sessions, TLS offload, rate limiting, canary splits |

### Scaling Modes

- **Vertical scaling (scale-up)**: Faster CPU/RAM/NVMe; simplest operationally, bounded by hardware ceiling and single point of failure.
- **Horizontal scaling (scale-out)**: Stateless app nodes behind a load balancer; move session state out of local RAM into Redis, JWTs, or database-backed stores.

## 3. Caching Strategies & Failure Modes

| Strategy | Read / Write Path | Strength | Risk |
|---|---|---|---|
| **Cache-Aside (Lazy)** | App checks cache -> on miss reads DB -> writes cache | Caches only hot data; resilient if cache goes down | Cold-start miss latency; stale data until TTL/invalidation |
| **Write-Through** | App writes cache + DB synchronously in one path | Cache stays fresh with durable store | Higher write latency; caches cold writes |
| **Write-Back (Write-Behind)** | App writes cache, flushes asynchronously to DB | Lowest write latency, absorbs write bursts | Risk of data loss if cache crashes before flush |
| **Read-Through** | Cache provider itself fetches from DB on miss | Simplifies app read code | Couples cache tier to datastore adapters |

- **Cache stampede / thundering herd**: Hot key expires and thousands of requests hit the DB simultaneously; mitigate with **TTL jitter**, single-flight request coalescing, or background refresh.
- **Cache penetration**: Repeated queries for non-existent IDs bypass cache; cache short-lived negative (`null`) markers or front lookups with a Bloom filter.
- **Cache avalanche**: Mass simultaneous expiration; randomize TTL windows and deploy Redis Sentinel/Cluster (see [`../../docker/redis/`](../../labs/devops/docker/redis/)).

## 4. Database Replication, Partitioning & Consistency

- **Primary–Replica replication**: Scale read-heavy traffic (`SELECT`s) across replicas; watch **replication lag** (route read-your-own-writes requests to primary briefly after mutations). See [`../../docker/mysql/`](../../labs/devops/docker/mysql/) and [`../../docker/postgre/`](../../labs/devops/docker/postgre/).
- **Vertical partitioning**: Split wide tables or separate domains into distinct databases/services.
- **Horizontal sharding**: Partition rows across nodes via **range**, **hash**, or **directory** keys; prefer **consistent hashing** with virtual nodes so adding/removing nodes moves only `~K/N` keys.
- **Hot-key / jumbo shard**: High-cardinality composite keys or salted suffixes prevent one celebrity tenant/item from saturating a single shard.

| Theorem / Model | Core Tradeoff | Practical Example |
|---|---|---|
| **CAP (during partition)** | Choose **CP** (Consistency, reject writes) or **AP** (Availability, accept stale/divergent reads) | Raft/etcd/banking ledger (CP) vs DNS/shopping cart/Cassandra tuned reads (AP) |
| **PACELC (normal + partition)** | Partition -> A vs C; Else -> **L**atency vs **C**onsistency | Dynamo/Cassandra (`PA/EL`), Spanner/CockroachDB (`PC/EC`), Postgres sync vs async replica |

## 5. Traffic Protection & Async Decoupling

- **Rate limiting algorithms**: **Token Bucket** (allows controlled bursts), **Leaky Bucket** (smooth constant outflow), **Fixed Window** (simple, burst spike at boundary), **Sliding Window Log/Counter** (smooth edge accuracy at moderate memory cost).
- **Queues & backpressure**: Decouple bursty writers from slower downstream processors via brokers/streams ([`../../microservices/KafkaVsRabbitMQ.md`](../../labs/architecture/microservices/KafkaVsRabbitMQ.md)); bound queue depth, expose consumer lag metrics, and attach a **Dead-Letter Queue (DLQ)** for poison messages.
- **Idempotency**: Require client-generated `Idempotency-Key` headers for retried writes/payments and store deduplication tokens atomically alongside business state updates.

## Cross-References

- [Architecture & Cloud Patterns](./architecture-and-cloud-patterns.md)
- [03 — Database: RDBMS & SQL](../03-database/rdbms-sql.md) & [NoSQL & Search](../03-database/nosql-and-search.md)
- [07 — Data Ecosystem: Ingestion, Streaming & Processing](../07-data-ecosystem/ingestion-streaming-processing.md)
