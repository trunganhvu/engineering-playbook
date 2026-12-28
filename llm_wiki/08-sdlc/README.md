# Software Development Lifecycle (SDLC)

> Engineering handbook covering delivery methodologies (Waterfall, Agile, Scrum, Kanban, PMI-ACP), estimation and project management, system architecture, testing strategy, code review, and release/incident operations.

[Back to Master Index](../README.md)

## Topic Guides

| Topic | Summary | File |
|---|---|---|
| Methodologies, Planning & Delivery | Waterfall/V-Model vs Agile/Scrum/Kanban, PMI-ACP principles, WBS estimation, deployment strategies (blue-green/canary), and incident management | [methodologies-and-delivery.md](./methodologies-and-delivery.md) |
| Architecture, Testing & Code Review | System design fundamentals, Monolith vs Microservices, testing pyramid (UT/IT/ST/UAT), test design techniques, QA workflows, and code review gates | [architecture-testing-and-review.md](./architecture-testing-and-review.md) |

## End-to-End Lifecycle Flow

1. **Discover & Plan**: Clarify requirements, decompose work via WBS/stories, and prioritize by business value and architectural risk.
2. **Design & Build**: Choose appropriate service boundaries, enforce coding standards, and write deterministic unit/integration tests alongside implementation.
3. **Verify & Review**: Execute functional/non-functional testing (UT/IT/ST/UAT), capture evidence, and enforce automated + peer code review gates.
4. **Release & Operate**: Ship via progressive delivery (blue-green/canary/feature flags), monitor SLOs, and run blameless postmortems.

## Repository Cross-References

- **Agile & PMI-ACP Study Library**: [pmi/acp/PMIACP/](../../local/pmi-acp-materials/) contains Agile Practice Guide, Scrum/Kanban guides, User Stories Applied, and PMI-ACP domain decks (Value-Driven Delivery, Stakeholder Engagement, Adaptive Planning).
- **Project Planning & Management**: [WBS.xlsm](../../labs/management/project-management/WBS.xlsm) for Work Breakdown Structure decomposition; [mba/](../../labs/management/mba/) and [TCDN/README.md](../../labs/management/mba/TCDN/README.md) for organizational management principles, DCF/ROI, and financial decision tradeoffs.
- **QA & Testing Playbook**: [01.ManualTest.md](../../labs/testing/manual-testing/01.ManualTest.md) details UT/IT/ST/UAT phases, black-box test design techniques, batch-job verification, and Postman collection runs.
- **Architecture & Messaging**: [KafkaVsRabbitMQ.md](../../labs/architecture/microservices/KafkaVsRabbitMQ.md) and [spring-boot-test](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-test/).

## Related Wiki Domains

- [DevOps — Git, CI/CD & Containers](../04-devops/README.md)
- [DevSecOps — Pipeline & AppSec](../05-devsecops/pipeline-and-appsec.md)
- [AI-Driven Lifecycle (AIDLC)](../09-aidlc/README.md)
- [12 — System Design](../12-system-design/README.md) — Scalability, caching, sharding, microservices, and cloud networking patterns.
