# 12 — System Design

[<- Back to Master Index](../README.md)

Concise engineering reference for **distributed backend architecture, scalability, cloud networking, and resilience**—synthesizing hands-on patterns across this repository's AWS, microservices, SQL, caching, and search directories.

> **Disambiguation — Backend System Design vs UI Design Systems**: This domain covers **distributed/backend architecture** (capacity estimation, load balancing, caching, sharding, replication, messaging, VPC networking, resilience). For **frontend/UI Design Systems** (tokens, accessible components, Figma-to-code sync, theming), see [11 — Design Systems](../11-design-system/README.md).

## Topic Guides

| Topic | Focus Areas | Primary Repo References |
|---|---|---|
| [Fundamentals & Scaling](./fundamentals-and-scaling.md) | Requirements framing, capacity estimation, CDN/L4/L7 load balancing, caching patterns, replication/sharding, CAP/PACELC, rate limiting, async queues | [`../../sql/`](../../sql/), [`../../docker/redis/`](../../docker/redis/), [`../../elasticsearch/`](../../elasticsearch/) |
| [Architecture & Cloud Patterns](./architecture-and-cloud-patterns.md) | Modular monolith vs microservices, API Gateway/BFF, Saga/Outbox, AWS VPC multi-AZ networking, SG vs NACL, cloud security pillars, resilience, observability | [`../../aws/AwsForBeginner.md`](../../aws/AwsForBeginner.md), [`../../microservices/KafkaVsRabbitMQ.md`](../../microservices/KafkaVsRabbitMQ.md), [`../../spring%20boot/demo/`](../../spring%20boot/demo/) |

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
- [11 — Design Systems](../11-design-system/README.md) — Frontend UI tokens, component libraries, and accessibility standards.
