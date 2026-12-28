# Architecture Patterns, Case Studies & Interview Playbook

[<- Back to System Design](./README.md) | [Master Index](../README.md)

Software architecture styles, Domain-Driven Design (DDD) essentials, microservice coordination, distilled lessons from well-known public engineering case studies, and a structured 45-minute system-design playbook.

## 1. Software Architectural Styles

| Style | Core Structure | Best Fit | Watch-Out |
|---|---|---|---|
| **Layered (N-Tier)** | Presentation -> Business -> Persistence -> DB | Standard CRUD enterprise apps | Anemic domain model & DB-centric coupling |
| **Hexagonal (Ports & Adapters)** | Domain core isolated behind interfaces; DB/HTTP/MQ plug in as adapters | Complex business rules needing testable swaps | Extra boilerplate for tiny CRUD services |
| **Clean Architecture** | Concentric rings; dependencies point strictly **inward** to entities/use cases | Long-lived regulated domains | Over-abstraction if applied dogmatically |
| **Pipe-and-Filter** | Independent transform stages linked by streams/channels | Compilers, ETL, video transcoding | Harder interactive request/response debugging |
| **MVC / MVP / MVVM** | UI separation: Controller routes, Presenter mediates view, ViewModel binds reactive state | Web/desktop/mobile client apps | Fat controllers/ViewModels if domain logic leaks |

## 2. Domain-Driven Design (DDD) Essentials

- **Ubiquitous Language**: Shared exact terminology used identically by domain experts, specs, code classes, and DB tables.
- **Bounded Context**: Explicit boundary inside which a model/term has one unambiguous meaning (e.g., `Order` in *Checkout* != `Order` in *Fulfillment*). Maps naturally to microservice or modular-monolith boundaries.
- **Entity vs Value Object**: **Entity** has persistent identity (`User`, `Order` — equal if ID matches). **Value Object** is immutable and defined solely by attributes (`Money(10, USD)`, `Address` — equal if values match).
- **Aggregate & Root**: Cluster of entities/value objects treated as one transactional consistency unit; external code mutates only through the **Aggregate Root** to preserve invariants.
- **Domain Event**: Immutable past-tense fact (`OrderPlaced`) emitted across boundaries; protect internal models from messy external APIs with an **Anti-Corruption Layer (ACL)**.

## 3. Microservices Coordination, 12-Factor & Repo Layout

- **Orchestration vs Choreography**: **Orchestration** uses a central coordinator/workflow engine (explicit visibility, easier error handling/compensation, single coordinator to operate). **Choreography** lets services react to emitted events independently (loose coupling, hidden implicit workflow graph and cycle risks when complex).
- **12-Factor App highlights**: Single codebase per app, explicit dependencies, config in env/secret manager, backing services as attached resources, strict build/release/run separation, stateless processes, port binding, concurrency via process scale-out, fast startup/graceful shutdown (disposability), dev/prod parity, logs as event streams, admin tasks as one-off processes.
- **Monorepo vs Multirepo**: **Monorepo** simplifies atomic cross-package refactors, shared lint/CI, and discoverability (needs Bazel/Turborepo/Nx caching at scale); **Multirepo** enforces strict ownership/access isolation and lightweight clones (harder coordinated breaking changes).

## 4. Distilled Public Engineering Case-Study Lessons

Synthesized architectural lessons from widely published engineering blogs and conference talks:

| System / Scale Problem | Core Bottleneck | Architectural Evolution / Lesson |
|---|---|---|
| **Trillion-message chat storage** *(e.g., Discord)* | Cassandra GC pauses & hot partitions causing read/write tail spikes | Partition messages by `(channel_id, time_bucket)`, coalesce concurrent reads via request coalescing in Rust/Go services, and adopt C++/shard-per-core LSM stores (ScyllaDB) to cut tail latency |
| **Scaling relational DBs 100x** *(e.g., Figma)* | Single Postgres primary hitting write/CPU limits | Exhaust low-risk wins first (query tuning, PgBouncer pooling, read replicas), then **vertical partitioning** (split tables by domain), then **horizontal sharding** with stable tenant/entity routing |
| **Global video & API edge** *(e.g., Netflix)* | Heterogeneous devices (TV/mobile/web) + huge egress & partial outages | Move to edge-tiered **API aggregation / BFF** + multi-tier caching (client -> CDN Open Connect -> EVCache/Memcached -> origin) + proactive fault injection (chaos engineering) |
| **High-trust payment platforms** *(e.g., Shopify)* | Duplicate charges & flash-sale bursts | Enforce idempotency keys everywhere, isolate flash-sale hotspots, separate auth/capture/reconciliation flows, degrade non-critical features gracefully |
| **Monolith -> Services -> Modularization** *(e.g., Airbnb, Uber, Prime Video)* | Early microservices overhead vs hyper-growth org contention | Split **only** along proven scaling/team boundaries; reverse over-fragmentation when network serialization/ops cost dominates (e.g., consolidating tightly coupled streaming steps back into a single process) |

## 5. 45-Minute System Design Interview / RFC Playbook

| Time | Phase | Concrete Output |
|---|---|---|
| `0–5 min` | **Clarify Scope** | Functional & non-functional requirements (QPS, p99 latency, availability, read/write ratio, data retention) |
| `5–10 min` | **Estimates** | Avg/peak RPS, daily/5-yr storage, cache working set (~20%), bandwidth |
| `10–25 min` | **High-Level Design** | Core APIs, DB schema sketch, end-to-end read/write flow diagram (Client -> Edge -> Services -> Storage) |
| `25–40 min` | **Deep Dives** | 2–3 real bottlenecks (hot keys, sharding key, concurrency/idempotency, consistency, failure modes) |
| `40–45 min` | **Wrap-Up** | Monitoring/SLOs, security/IAM, tradeoffs left out, evolution path from MVP -> 100x scale |

## Cross-References

- [Fundamentals & Scaling](./fundamentals-and-scaling.md)
- [Architecture & Cloud Patterns](./architecture-and-cloud-patterns.md)
- [Classic System Design Blueprints & Payments](./classic-designs-and-payments.md)
- [08 — SDLC: Architecture, Testing & Code Review](../08-sdlc/architecture-testing-and-review.md)
