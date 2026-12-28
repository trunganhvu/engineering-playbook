# 12 — System Design

[<- Back to Master Index](../README.md)

Concise engineering reference for **distributed backend architecture, scalability, cloud networking, and resilience**—synthesizing hands-on patterns across this repository's AWS, microservices, SQL, caching, and search directories.

> **Disambiguation — Backend System Design vs UI Design Systems**: This domain covers **distributed/backend architecture** (capacity estimation, load balancing, caching, sharding, replication, messaging, VPC networking, resilience). For **frontend/UI Design Systems** (tokens, accessible components, Figma-to-code sync, theming), see [11 — UI Design Systems](../11-ui-design-system/README.md).

## Topic Guides

| Topic | Focus Areas | Primary Repo References |
|---|---|---|
| [Fundamentals & Scaling](./fundamentals-and-scaling.md) | Requirements framing, capacity estimation, CDN/L4/L7 load balancing, caching patterns, replication/sharding, CAP/PACELC, rate limiting, async queues | [`../../sql/`](../../labs/databases/sql/), [`../../docker/redis/`](../../labs/devops/docker/redis/), [`../../elasticsearch/`](../../labs/databases/elasticsearch/) |
| [Architecture & Cloud Patterns](./architecture-and-cloud-patterns.md) | Modular monolith vs microservices, API Gateway/BFF, Saga/Outbox, AWS VPC multi-AZ networking, SG vs NACL, cloud security pillars, resilience, observability | [`../../aws/AwsForBeginner.md`](../../labs/devops/aws/AwsForBeginner.md), [`../../microservices/KafkaVsRabbitMQ.md`](../../labs/architecture/microservices/KafkaVsRabbitMQ.md), [`../../spring%20boot/demo/`](../../labs/frameworks/spring-boot/demo/) |
| [APIs, Protocols & Networking](./api-protocols-and-networking.md) | HTTP/1→2→3, polling/SSE/WS/webhooks, REST/GraphQL/gRPC, pagination, LB algorithms, OSI/TCP/UDP/DNS/NAT, URL-to-browser flow | [`../../spring%20boot/spring-boot-all/spring-cloud-gateway/`](../../labs/frameworks/spring-boot/spring-boot-all/spring-cloud-gateway/) |
| [Distributed Primitives & Storage](./distributed-primitives-and-storage.md) | Unique IDs, distributed locks, Raft/gossip, delivery semantics, Event Sourcing/CQRS, B-Tree vs LSM, isolation levels, S3/erasure coding, cache eviction/Redis, DR (RTO/RPO) | [`../../docker/redis/`](../../labs/devops/docker/redis/), [`../../sql/`](../../labs/databases/sql/) |
| [Security & Auth Deep Dive](./security-and-auth-deep-dive.md) | Encoding/encryption/hashing/signing, TLS 1.3 handshake, Argon2id/bcrypt, cookies vs JWT vs PASETO, OAuth2/PKCE/OIDC/SSO, RBAC/ABAC/ReBAC, passkeys/TOTP | [`../../spring%20boot/spring-boot-3-keycloak-integration/`](../../references/spring-boot-3-keycloak-integration/) |
| [Classic Designs & Payments](./classic-designs-and-payments.md) | Blueprints for chat, newsfeed, notifications, Google Docs (OT/CRDT), maps/proximity, video streaming, search, URL shortener, A/B platform, double-entry payments | [`../../microservices/KafkaVsRabbitMQ.md`](../../labs/architecture/microservices/KafkaVsRabbitMQ.md) |
| [Architecture Patterns & Case Studies](./architecture-patterns-and-case-studies.md) | Layered/Hexagonal/Clean/MVC, DDD, orchestration vs choreography, 12-Factor, public scale case-study lessons, 45-min design playbook | [`../../java/DesignPatterns/`](../../labs/languages/java/DesignPatterns/) |

## Standard System Design Workflow

```text
1. Clarify scope (FR / NFR, QPS, latency SLO, read/write ratio, durability)
2. Back-of-the-envelope estimate (storage, bandwidth, cache memory, shard count)
3. Sketch high-level data flow (Client -> CDN/WAF -> LB/API Gateway -> Services -> DB/Cache/Queue)
4. Deep-dive bottlenecks (hot keys, replication lag, idempotency, failure domains)
5. Define observability & security (metrics, traces, least-privilege IAM, private subnets)
```

## Related Wiki Domains

- [03 — Database](../03-database/README.md) — OLTP/MVCC, indexing, SQL vs NoSQL, and vector/search engines.
- [04 — DevOps](../04-devops/README.md) — Containers, orchestration, IaC, CI/CD, and monitoring stacks.
- [05 — DevSecOps](../05-devsecops/README.md) — IAM, Zero Trust, AppSec, and cloud/container hardening.
- [07 — Data Ecosystem](../07-data-ecosystem/README.md) — Kafka internals, CDC, streaming, and lakehouse storage.
- [08 — SDLC](../08-sdlc/README.md) — Delivery methodologies, testing pyramid, and code review gates.
- [11 — UI Design Systems](../11-ui-design-system/README.md) — Frontend UI tokens, component libraries, and accessibility standards.
