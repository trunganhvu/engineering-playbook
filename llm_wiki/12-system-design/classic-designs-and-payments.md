# Classic System Design Blueprints & Payments

[<- Back to System Design](./README.md) | [Master Index](../README.md)

Concise architectural blueprints for recurring large-scale system designs plus payment and fintech engineering invariants.

## 1. Real-Time & Social Systems

### Chat Application (1-to-1 & Group Messaging)
- **Data path**: Clients hold persistent **WebSocket** connections to stateless-routing **Chat Gateways**; a session-routing map (Redis) tracks `user_id -> gateway_node`. Inbound messages persist first (with client-generated `client_msg_id` for dedup/idempotency + server monotonic sequence per conversation), fan out to online recipients via gateway pub/sub, and enqueue offline recipients to push notifications.
- **Storage**: Wide-column / LSM store partitioned by `(conversation_id, bucket)` with time-ordered IDs (UUIDv7/Snowflake) so recent-message pagination reads sequentially. Group fan-out stays bounded (e.g., < 500–1000 members push; massive broadcast channels pull on read).

### News Feed / Timeline
- **Fan-out on Write (Push)**: On publish, write `post_id` into every follower's Redis timeline cache. Ultra-fast reads (`O(1)`), terrible for celebrities with millions of followers.
- **Fan-out on Read (Pull)**: Fetch and merge recent posts from followed accounts at read time. Zero wasted write amplification; slower reads.
- **Hybrid**: Push for regular accounts; pull and merge celebrity posts on read.

### Push Notification System
- **Flow**: Producers publish notification events -> **Notification Service** checks user preferences, locale templates, dedup/rate limits (avoid spam) -> dispatches to per-channel Kafka/SQS queues -> workers deliver to **APNs** (iOS), **FCM** (Android), SMTP/SES (email), or SMS providers. Include retry with exponential backoff and DLQ for bounced tokens.

## 2. Collaborative, Spatial & Media Systems

### Collaborative Document Editor (Google Docs-style)
- **Concurrency conflict resolution**: Either **OT (Operational Transformation)** (central server orders and transforms concurrent edits; complex rules) or **CRDTs (Conflict-free Replicated Data Types)** (mathematically commutative operations safe offline/peer-to-peer; higher metadata memory overhead).
- **Persistence**: Maintain an append-only operation log alongside periodic document snapshots so reconnecting clients catch up quickly instead of replaying millions of edits.

### Proximity & Maps Service (Geospatial)
- **Spatial indexing**: Earth coordinates mapped to 1D/hierarchical buckets so "find nearby drivers/POIs" avoids full-table distance scans:
  - **Geohash**: Base32 Z-order curve string prefix (`LIKE '9q8yy%'`); watch edge-boundary distortion (query neighbor cells too).
  - **Quadtree**: In-memory adaptive 4-way split (denser cities split deeper); fast reads, rebuild/lock cost on frequent moves.
  - **H3**: Hexagonal hierarchical grid (uniform neighbor distances); popular for ride-sharing pricing & supply/demand.
- **Maps routing**: Precompute hierarchical road-graph tiles/contraction hierarchies across regions rather than running raw Dijkstra globally.

### Video Upload & Live Streaming
- **VOD Upload**: Client requests **presigned S3 multipart upload URLs** -> uploads raw chunks straight to object storage -> completion event triggers **transcode DAG** (FFmpeg workers splitting video into GOP segments across resolutions `360p–4K` + codecs) -> outputs **HLS / DASH** playlists + `.ts`/`.m4s` segments served via **CDN**.
- **Live Streaming**: Broadcaster ingests via **RTMP / SRT / WebRTC** -> transcode packager segments into Low-Latency HLS/DASH -> edge CDN fans out to millions of viewers.

## 3. Search, URLs & Experimentation

| System | Core Architecture | Key Bottleneck & Mitigation |
|---|---|---|
| **Web Crawler & Search Engine** | URL Frontier (politeness queues) -> HTML fetcher -> Content hash + Bloom filter dedup -> Tokenizer -> **Inverted Index** (sharded by doc ID or term) -> Ranker (BM25 + vector/ML) | Spider traps & duplicate pages (canonical URLs + SimHash); shard scatter-gather tail latency |
| **URL Shortener** | Base62-encoded unique ID (counter/Snowflake) or hash + collision check -> KV/DB mapping -> Redis hot cache -> `302` (track analytics) vs `301` (CDN/browser cached) | Hot viral links & write bursts; cache hot slugs + async click counter batching |
| **A/B Experiment Platform** | Deterministic hash `hash(user_id + experiment_id) % 100` -> bucket config cache -> Exposure & conversion event log -> statistical analysis warehouse (CUPED / SRM checks) | Sample Ratio Mismatch (SRM) & peeking bias; log exposure at point of treatment |

## 4. Payments & Fintech Engineering Invariants

Payments cannot tolerate silent loss, drift, or duplicate execution — correctness outranks raw throughput:

```text
Checkout -> Payment Service (Idempotency-Key) -> Ledger (Double-Entry Pending)
         -> Card/PSP Gateway (Auth -> Capture) -> Webhook/Async Confirm
         -> Ledger (Posted/Settled) -> Daily T+1 Reconciliation vs Bank/PSP Statements
```

| Principle | Rule | Failure Prevented |
|---|---|---|
| **Double-Entry Ledger** | Every movement writes **balanced immutable rows** (`debit` = `credit`, sum = `0`); never `UPDATE balance = balance - 10` in place | Unauditable balance drift & silent rounding errors (use integer minor units like cents, never floats!) |
| **Strict Idempotency** | Require unique `Idempotency-Key` stored atomically with request/response state on client->API **and** API->PSP calls | **Double charges** during retries/timeouts |
| **State Machine + Async Webhooks** | Model explicit transitions (`INIT -> AUTHORIZED -> CAPTURED -> SETTLED / REFUNDED / FAILED`); never trust synchronous timeouts as failure | Stuck/orphaned transactions & premature retries |
| **Reconciliation Engine** | Automated 3-way match comparing internal ledger, PSP reports, and bank settlement statements; alert on even `$0.01` mismatch | Silent fee/chargeback/settlement discrepancies |
| **Hotspot Accounts** | Shard large merchant/platform fee accounts into `N` sub-accounts (aggregated on read) | Lock contention when thousands of buyers pay one merchant simultaneously |

- **Payment rails overview**: **Card networks** (Customer -> Merchant -> Acquirer/PSP -> Network [Visa/MC] -> Issuing Bank: Auth in seconds, Clearing/Settlement batched T+1–T+3), **Bank transfers** (`ACH`/`SEPA` batched, low cost; `FedNow`/`UPI`/VietQR instant real-time), **SWIFT** (cross-border correspondent messaging), **Digital Wallets** (tokenized card/stored balance).
- **Vietnam & E-Wallet Case Patterns (MiniWallet, VNPay IPN, Ticketing)**:
  - **MiniWallet & Top-Up Saga**: Model `pending -> posted` double-entry transfers across user/merchant/clearing accounts; use Saga compensation when bank/gateway credit succeeds but wallet ledger fails (or vice versa).
  - **VNPay / Third-Party Payment IPN**: Verify HMAC/checksum signature, persist raw IPN payload, handle **late/duplicate/out-of-order IPNs** idempotently via transaction reference (`vnp_TxnRef`), return expected ACK codes, and run scheduled **queryDR + daily reconciliation**.
  - **Seat Booking Without Overselling**: Combine short-lived seat **holds** (TTL expiration) with conditional atomic `UPDATE seats SET status='HELD' WHERE id=? AND status='AVAILABLE'` (or pessimistic row lock) and an immutable booking ledger; never check availability in Java memory before updating.

## 5. High-Value Failure Modes & Low-Level Implementation Drills

- **Redis outage (100x DB spike)**: If cache dies at `10,000` read RPS, unprotected traffic slams PostgreSQL directly; mitigate with local L1 micro-cache fallback, circuit breakers, rate limiting/load shedding, and graceful degradation.
- **Database connection pool exhaustion**: Slow downstream calls or `open-in-view` pin HikariCP slots until all requests queue and time out; keep transactions short, set connection/statement timeouts, and size pools strictly below DB `max_connections`.
- **Check-then-act lazy cache bug**: Two threads checking `if (cache.get(k) == null)` race to compute and overwrite; use atomic `computeIfAbsent` (watch blocking inside `ConcurrentHashMap`!) or single-flight coalescing.
- **Custom LRU Cache in Java**: Extend `LinkedHashMap(capacity, 0.75f, true)` (access-order = `true`) and override `removeEldestEntry(Map.Entry eldest)` returning `size() > capacity` (guard with a lock if shared across threads).
- **Multi-language & scheduling data modeling**: Separate entity core rows from `(entity_id, locale)` translation tables for i18n; store recurring availability as rule + exception override rows (UTC + IANA timezone ID like `Asia/Ho_Chi_Minh`, never fixed `+07:00` offset alone where DST exists).

## Cross-References

- [Fundamentals & Scaling](./fundamentals-and-scaling.md)
- [Distributed Primitives, Storage & Recovery](./distributed-primitives-and-storage.md)
- [Architecture Patterns & Case Studies](./architecture-patterns-and-case-studies.md)
