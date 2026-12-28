# SDLC Architecture, Testing & Code Review

> Engineering reference for system design principles, Monolith vs Microservices tradeoffs, the testing pyramid, black-box/white-box test design, QA evidence workflows, and code review standards.

[Domain Index](./README.md) | [Master Index](../README.md)

## System Design & Architecture Tradeoffs

Synthesizing [12 — System Design](../12-system-design/README.md) and [Architecture & Cloud Patterns](../12-system-design/architecture-and-cloud-patterns.md):

| Pattern | Strengths | Weaknesses | When to Choose |
|---|---|---|---|
| **Modular Monolith** | Simple deployment, ACID transactions, low latency, easy refactoring | Single scaling unit, shared runtime blast radius | Early/mid products, small-to-medium teams |
| **Microservices** | Independent deploy/scale, polyglot stacks, fault isolation | Distributed transactions (Sagas), network latency, observability overhead | Large orgs with clear bounded contexts & scaling bottlenecks |
| **Event-Driven** | Loose temporal coupling, spike buffering, audit log | Eventual consistency, harder end-to-end debugging | Cross-service async workflows ([KafkaVsRabbitMQ.md](../../labs/architecture/microservices/KafkaVsRabbitMQ.md)) |

### Core Scalability Building Blocks

- **Load Balancing & Edge**: L4/L7 load balancers, TLS termination, CDN caching, rate limiting, and API Gateway routing ([spring-cloud-gateway](../../labs/frameworks/spring-boot/spring-boot-all/spring-cloud-gateway/)).
- **Caching**: Cache-aside / read-through in Redis ([spring-boot-redis-cache](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-redis-cache/)) with explicit TTLs and jitter to avoid thundering herds.
- **Resilience**: Timeouts, bounded retries with exponential backoff + jitter, circuit breakers ([spring-boot-circuit-breaker](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-circuit-breaker/)), and bulkheads.

## Software Testing Pyramid & Phases

Synthesizing [01.ManualTest.md](../../labs/testing/manual-testing/01.ManualTest.md) and automated testing practice:

| Level | Scope & Environment | Primary Owner | Typical Tools & Coverage |
|---|---|---|---|
| **Unit Testing (UT)** | Isolated function/method/service logic (local/CI) | Developer | JUnit/Mockito ([spring-boot-test](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-test/)), pytest, Vitest; C0/C1/C2 branch coverage |
| **Integration Testing (IT)** | Service-to-DB, FE-to-BE, module contracts (dev/IT env) | Dev & QA | Testcontainers, Postman/Newman, MSW; strategies: Incremental, Top-Down (stubs), Bottom-Up (drivers), Sandwich, Big Bang |
| **System Testing (ST)** | End-to-end deployed system in prod-like staging | QA / Test | Playwright, Selenium, batch & file verification |
| **Acceptance Testing (UAT)** | Business & stakeholder validation before go-live | End User / PO | Production-like scenarios; critical defect triage |

### Non-Functional Testing Types

- **Performance / Load / Stress Testing**: Validate response-time SLAs under normal volume (**Load**), peak/breaking points (**Stress**), and sustained multi-hour memory/connection-leak checks (**Soak**) using JMeter or k6.
- **Security Testing**: SAST (source scan, e.g., SonarQube), DAST (running app scan, e.g., OWASP ZAP, Burp Suite), IAST, and RASP.
- **Regression, Smoke & Exploratory**: Smoke tests verify core paths after each build; regression prevents re-opening fixed bugs; free/monkey testing probes unexpected inputs.

## Black-Box & White-Box Test Design Techniques

| Technique | Focus | Key Cases to Include |
|---|---|---|
| **Boundary Value Analysis** | Edges of valid/invalid input ranges | `min - 1`, `min`, `min + 1`, nominal, `max - 1`, `max`, `max + 1` |
| **Equivalence Partitioning** | Representative sample per input class | One valid value per valid class + one per invalid class |
| **Decision Table** | Multi-condition boolean rules | Every distinct combination of conditions and expected outcomes |
| **State Transition** | Lifecycle status workflows | Valid transitions, invalid transitions, intermediate state checks |
| **Batch & Outsource QA Rigor** | Multi-step DB/file mutations | Before/after snapshots, intermediate step debugging, 10k+ row volume & special chars (UTF-8, wildcards, SQLi strings) |

```text
# Outsource / Enterprise QA Verification Loop (from test/01.ManualTest.md)
1. Freeze Detail Design (DD) & scope -> derive test matrix (boundary, decision table, degrade cases)
2. Prepare repeatable test data (SQL seed / Postman runner / cloned golden records)
3. Capture BEFORE evidence -> execute test (debug intermediate DB states if overwritten) -> capture AFTER evidence
4. Report defects (Jira/Redmine/Backlog) -> verify fix -> run regression + capture closure evidence
```

## Code Review & Quality Gates

- **Author Checklist**: Small focused PR (`< 400` LOC changed), linked ticket/story, tests covering happy path + edge cases, no leaked secrets or debug leftovers.
- **Reviewer Focus**:
  1. *Correctness & Edge Cases*: Concurrency, null/empty inputs, error handling, backward-compatible API/DB changes.
  2. *Security & Reliability*: Authz checks, parameterized queries, timeouts, idempotency.
  3. *Maintainability*: Clear naming, minimal coupling, no speculative abstractions.
- **Architectural Drivers & Senior Practices**: Tie design choices explicitly to **architectural drivers** (availability, latency, consistency, cost, team size) and documented tradeoffs; handle review disagreements with evidence/ADRs rather than taste; decompose work into vertical slices, onboard systematically onto legacy codebases (entry points -> data model -> deploy path -> tests), and mentor through pairing and clear feedback.
- **Automated Gates**: Formatting/linting, unit/integration suite, coverage thresholds, and static analysis ([spring-boot-sonarqube](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-sonarqube/)) must pass before human approval.

## Best Practices & Common Pitfalls

- **Best Practice**: Keep the test pyramid upright — fast deterministic unit/contract tests in bulk, narrow E2E tests for critical user journeys.
- **Best Practice**: Capture intermediate state evidence in multi-step batch jobs where final state overwrites intermediate columns.
- **Pitfall — Ice Cream Cone Anti-Pattern**: Relying primarily on slow, flaky manual or UI E2E tests creates multi-hour CI bottlenecks and missed edge-case coverage.
- **Pitfall — Rubber-Stamp Code Reviews**: Approving 2,000-line PRs with "LGTM" skips architectural and security scrutiny; split large changes into stacked or incremental PRs.

## Cross-References

- [Methodologies, Estimation & Delivery](./methodologies-and-delivery.md)
- [Testing & Agentic Automation](../10-automation/testing-and-agentic-automation.md)
- [Pipeline & Application Security](../05-devsecops/pipeline-and-appsec.md)
- [12 — System Design](../12-system-design/README.md)
