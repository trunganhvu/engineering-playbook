# `llm_wiki` — IT Knowledge Base

A structured, English-language engineering wiki and cheat-sheet repository organizing core IT knowledge across **12 technical domains**, cross-linked directly to the hands-on labs in [`../labs/`](../labs/README.md).

## Knowledge Base Overview

- **12 Core IT Domains**: Concise references, comparison tables, code/CLI cheat-sheets, and production pitfalls across languages, frameworks, databases, DevOps, DevSecOps, ML/DL, the data ecosystem, SDLC, AIDLC, automation, UI design systems, and backend system design.
- **Hands-On Integration**: Wiki guides link directly into real experiments, Docker Compose stacks, Spring Boot modules, Vue projects, and SQL notes under [`../labs/`](../labs/README.md).

## Domain Navigation

| # | Domain | Hub | Key Coverage |
|---|---|---|---|
| 01 | Programming Languages | [01 — Programming Languages](./01-programming-languages/README.md) | Java, C/C++, Python, Kotlin, Rust, Go, TypeScript/JS, C#, SQL, Shell |
| 02 | Frameworks | [02 — Frameworks](./02-frameworks/README.md) | React, Next.js 15, Vue 3, Angular, Svelte, Tailwind, Spring Boot 3, FastAPI, Django, NestJS, Go/Rust/.NET |
| 03 | Database | [03 — Database](./03-database/README.md) | PostgreSQL, MySQL, Oracle, SQL Server, MVCC, indexing, Redis, MongoDB, Cassandra, Elasticsearch, Vector DBs |
| 04 | DevOps | [04 — DevOps](./04-devops/README.md) | Linux, Git, Jenkins, GitLab CI, GitHub Actions, Docker, Swarm, Kubernetes, AWS, Terraform, Prometheus/Grafana, ELK |
| 05 | DevSecOps | [05 — DevSecOps](./05-devsecops/README.md) | Shift-left SAST/DAST/SCA, SonarQube, SBOM/Cosign, OWASP Top 10, Zero Trust, OAuth2/OIDC/Keycloak, AWS SG/NACL |
| 06 | ML & Neural Networks | [06 — ML & Neural Networks](./06-ml-and-neural-networks/README.md) | Classical ML, feature engineering, XGBoost, CNN/RNN, Attention/Transformers, PyTorch, RAG, LoRA, MLOps |
| 07 | Data Ecosystem | [07 — Data Ecosystem](./07-data-ecosystem/README.md) | ETL/ELT, Kafka vs RabbitMQ, Spark, Flink, CDC, Warehouses/Lakehouses (Iceberg/Delta), dbt, Airflow/Dagster, Governance |
| 08 | SDLC | [08 — SDLC](./08-sdlc/README.md) | Waterfall, Agile, Scrum, Kanban, PMI-ACP, WBS, release strategies, system design, testing pyramid, code review |
| 09 | AIDLC | [09 — AIDLC](./09-aidlc/README.md) | Spec-driven AI coding, BMAD-Method roles, brownfield workflows, `.cursorignore`/`.mdc` rules, LLM evals & guardrails |
| 10 | Automation | [10 — Automation](./10-automation/README.md) | Bash/PowerShell/Python CLI, Maven/Gradle/Make, n8n/Temporal, Ansible/Terraform, Playwright/Cypress, API & agentic automation |
| 11 | UI Design Systems | [11 — UI Design Systems](./11-ui-design-system/README.md) | UI tokens (DTCG `2025.10`), GitHub repos, courses/books/roadmap, CSS `@layer` & theming, community hard problems |
| 12 | System Design | [12 — System Design](./12-system-design/README.md) | Capacity estimation, CDN/LB, caching, sharding, CAP/PACELC, microservices, protocols, auth, payments, architecture patterns |

## Local Verification & Inventory

- Local inventory file: `repo-inventory.md` (tracks `labs/`, `references/`, and `local/` mappings).
- Run the Python 3.12+ standard-library integrity verifier after edits:

```bash
python llm_wiki/scripts/verify_wiki.py
```

The verifier validates required files and hub coverage, UTF-8 encoding, minimum line counts, English-only prose rules, zero placeholder markers, relative Markdown links and heading anchors, and full top-level directory coverage.
