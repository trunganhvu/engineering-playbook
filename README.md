<div align="center">

# Engineering Tutorials & IT Knowledge Base

**Hands-on code labs, DevOps templates, architecture notes, and a 12-domain engineering wiki built from 2023 to 2026.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Wiki Domains](https://img.shields.io/badge/llm__wiki-12%20Domains-2ea44f)](./llm_wiki/README.md)
[![Labs](https://img.shields.io/badge/labs-9%20Categories-0969da)](./labs/README.md)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-55%2B%20Modules-6db33f)](./labs/frameworks/spring-boot/)
[![Docker](https://img.shields.io/badge/Docker-12%20Stacks-2496ed)](./labs/devops/docker/)
[![Vue](https://img.shields.io/badge/Vue-5%20Projects-42b883)](./labs/frameworks/vue/)

[Knowledge Base (`llm_wiki`)](./llm_wiki/README.md) · [Hands-On Labs (`labs`)](./labs/README.md) · [Repository Map](#repository-map) · [Quick Start](#quick-start) · [Credits](#external-references--credits)

</div>

---

## Why This Repo Exists

Most learning repositories become flat dumps of half-forgotten folders. This monorepo separates **synthesized reference knowledge** from **runnable experiments**:

- **[`llm_wiki/`](./llm_wiki/README.md)** — Concise, English-language engineering wiki and cheat-sheets across **12 core IT domains** (48 Markdown guides, from Java/SQL/Docker to AIDLC, UI Design Systems, and System Design).
- **[`labs/`](./labs/README.md)** — Self-authored source code, Docker Compose topologies, CI/CD pipelines, SQL benchmarks, and Vietnamese/English study notes organized cleanly by engineering discipline.

```mermaid
flowchart LR
    W["llm_wiki/\n12 Domain Guides"] <--> L["labs/\nCode & Templates"]
    L --> LANG["languages/\nJava · JS"]
    L --> FW["frameworks/\nSpring Boot · Vue"]
    L --> DB["databases/\nSQL · Elasticsearch"]
    L --> OPS["devops/\nAWS · Git · CI/CD · Docker · Observability"]
    L --> ARCH["architecture/\nMicroservices"]
    L --> QA["testing/\nManual QA"]
    L --> AI["ai-engineering/\nBMAD · AI Editors"]
    L --> MGMT["management/\nWBS · MBA"]
    L --> PERS["personal/\nEnglish"]
```

---

## Repository Map

```text
engineering-playbook/
├── README.md                  # Repository overview & navigation
├── LICENSE                    # MIT License
├── .gitignore                 # Ignores local/, references/, build outputs, logs, backups, secrets
├── llm_wiki/                  # 12-domain English IT knowledge base
│   ├── 01-programming-languages/
│   ├── 02-frameworks/
│   ├── 03-database/
│   ├── 04-devops/
│   ├── 05-devsecops/
│   ├── 06-ml-and-neural-networks/
│   ├── 07-data-ecosystem/
│   ├── 08-sdlc/
│   ├── 09-aidlc/
│   ├── 10-automation/
│   ├── 11-ui-design-system/
│   └── 12-system-design/
└── labs/                      # Organized self-study code, configs & notes
    ├── languages/             # java/, javascript/
    ├── frameworks/            # spring-boot/, vue/
    ├── databases/             # sql/, elasticsearch/
    ├── devops/                # aws/, git/, cicd/, docker/, observability/
    ├── architecture/          # microservices/
    ├── testing/               # manual-testing/
    ├── ai-engineering/        # bmad-method/, ai-editors/
    ├── management/            # project-management/, mba/
    └── personal/              # english/
```

> **Local-only folders (gitignored, not pushed to GitHub):**
> - `references/` — Third-party upstream repositories kept with their own `.git/` history so they can be updated via `git pull`. See [External References & Credits](#external-references--credits).
> - `local/` — Copyrighted study books/quizzes (`pmi-acp-materials/`) and local runtime database volumes (`mysql-db/`).

---

## Knowledge Base (`llm_wiki`)

| # | Domain | Highlights |
|---|---|---|
| 01 | [Programming Languages](./llm_wiki/01-programming-languages/README.md) | Java 25 LTS & JVM internals, C/C++, Python, Kotlin, Rust, Go, JS/TS |
| 02 | [Frameworks](./llm_wiki/02-frameworks/README.md) | React, Next.js, Vue 3, Angular, Svelte, Spring Boot 3, FastAPI, Django, NestJS |
| 03 | [Database](./llm_wiki/03-database/README.md) | PostgreSQL, MySQL, Oracle, SQL Server, MVCC, locking, indexing, Redis, ES, Vector DBs |
| 04 | [DevOps](./llm_wiki/04-devops/README.md) | Linux, Git, Jenkins, GitLab CI, Docker, Swarm, Kubernetes, AWS, Terraform, LGTM/ELK |
| 05 | [DevSecOps](./llm_wiki/05-devsecops/README.md) | SAST/DAST/SCA, SonarQube, SBOM/Cosign, OWASP Top 10, OAuth2/OIDC/Keycloak, IAM |
| 06 | [ML & Neural Networks](./llm_wiki/06-ml-and-neural-networks/README.md) | Classical ML, XGBoost, CNN/RNN, Transformers, PyTorch, hybrid RAG, LoRA, MLOps |
| 07 | [Data Ecosystem](./llm_wiki/07-data-ecosystem/README.md) | ETL/ELT, Kafka vs RabbitMQ, Spark, Flink, CDC, Iceberg/Delta, dbt, Airflow/Dagster |
| 08 | [SDLC](./llm_wiki/08-sdlc/README.md) | Agile, Scrum, Kanban, PMI-ACP, WBS, release strategies, code review, testing pyramid |
| 09 | [AIDLC](./llm_wiki/09-aidlc/README.md) | Spec-driven AI workflows, BMAD-Method roles, `.mdc` rules, evals & AI PR review |
| 10 | [Automation](./llm_wiki/10-automation/README.md) | Shell/Python CLI, Maven/Gradle, n8n/Temporal, Ansible, Playwright/Selenium, JUnit/Mockito |
| 11 | [UI Design Systems](./llm_wiki/11-ui-design-system/README.md) | W3C DTCG `2025.10` tokens, CSS `@layer`, audited GitHub DS repos, real-world pitfalls |
| 12 | [System Design](./llm_wiki/12-system-design/README.md) | Scaling, protocols, distributed primitives, auth, payments/sagas, architecture patterns |

---

## Hands-On Labs (`labs`)

| Category | Contents | Wiki Companion |
|---|---|---|
| [languages/](./labs/languages/) | Core Java (OOP, SOLID, Design Patterns, Reactor, `CompletableFuture`, race conditions) & JavaScript coercion notes | [01 — Languages](./llm_wiki/01-programming-languages/README.md) |
| [frameworks/](./labs/frameworks/) | Spring Boot (`55` modules in `spring-boot-all/`, AWS demos, JHipster, Keycloak) & `5` Vue 3 projects (Pinia, Axios, MSW, PrimeVue) | [02 — Frameworks](./llm_wiki/02-frameworks/README.md) |
| [databases/](./labs/databases/) | MySQL/PostgreSQL/Oracle/SQL Server guides, sample DB, index benchmarks, Elasticsearch + Kibana + Spring Boot ELK | [03 — Database](./llm_wiki/03-database/README.md) |
| [devops/](./labs/devops/) | AWS beginner guide, Git/SSH flows, Jenkins/GitLab CI pipelines, `12` Docker template stacks (incl. replication, Redis Sentinel, Swarm, Django, FastAPI), Prometheus + Grafana | [04 — DevOps](./llm_wiki/04-devops/README.md) |
| [architecture/](./labs/architecture/) | Kafka vs RabbitMQ comparison notes | [07 — Data](./llm_wiki/07-data-ecosystem/README.md), [12 — System Design](./llm_wiki/12-system-design/README.md) |
| [testing/](./labs/testing/) | Manual testing fundamentals (UT/IT/ST/AT, functional vs non-functional, Postman) | [08 — SDLC](./llm_wiki/08-sdlc/README.md), [10 — Automation](./llm_wiki/10-automation/README.md) |
| [ai-engineering/](./labs/ai-engineering/) | BMAD-Method multi-agent portal project & Vue 2.7 AI-editor starter | [09 — AIDLC](./llm_wiki/09-aidlc/README.md) |
| [management/](./labs/management/) | WBS workbook (`WBS.xlsm`) & MBA notes (`Quản trị học`, `TCDN`) | [08 — SDLC](./llm_wiki/08-sdlc/README.md) |
| [personal/](./labs/personal/) | Non-IT self-study notes (IELTS Writing Part 2) | — |

---

## Quick Start

### Clone

```bash
git clone https://github.com/trunganhvu/engineering-playbook.git
cd engineering-playbook
```

### Run a Docker Stack (Example: Observability or FastAPI)

```bash
cd labs/devops/observability/docker_grafana_prometheus
docker compose up -d
```

```bash
cd labs/devops/docker/fastapi
docker compose up --build
```

### Run a Spring Boot Module

```bash
cd labs/frameworks/spring-boot/spring-boot-all/spring-boot-aop
./mvnw spring-boot:run
```

### Run a Vue Project

```bash
cd labs/frameworks/vue/vue3-axios-msw
npm install
npm run dev
```

*(Note: Python web/DB examples live under [`labs/devops/docker/`](./labs/devops/docker/) in `fastapi/`, `django/`, and `python-postgresql/`.)*

---

## External References & Credits

Third-party repositories studied alongside this workspace are kept locally under gitignored `references/` (not redistributed here) so their upstream Git history remains intact:

- [Tomilola-ng/nextjs15-starter](https://github.com/Tomilola-ng/nextjs15-starter) — Next.js 15 starter reference
- [eamal27/pmi-acp](https://github.com/eamal27/pmi-acp) — PMI-ACP study reference
- [vulinh64/spring-boot-3-keycloak-integration](https://github.com/vulinh64/spring-boot-3-keycloak-integration) — Spring Boot 3 + Keycloak JWT integration
- [kwishna/SpringBootOpenAI](https://github.com/kwishna/SpringBootOpenAI) — Spring Boot + OpenAI integration examples

---

## Security & Hygiene Notes

- Generated build artifacts (`*.class`, `target/`, `node_modules/`), backups (`*~`), logs (`*.log`), local runtime database data (`mysql-db/`), and copyrighted PDF archives are excluded via [`.gitignore`](./.gitignore).
- `.env`, `.env.*`, and `*.cnf` files are ignored via [`.gitignore`](./.gitignore). Copy the provided `.env.example` / `.my.cnf.example` templates and fill in local values before running [`labs/devops/docker/python-postgresql/`](./labs/devops/docker/python-postgresql/), [`labs/devops/observability/prometheus_mysql/`](./labs/devops/observability/prometheus_mysql/), [`labs/frameworks/spring-boot/spring-boot-all/spring-boot-master-slave-postgre/`](./labs/frameworks/spring-boot/spring-boot-all/spring-boot-master-slave-postgre/), or [`labs/frameworks/vue/vue3-axios-msw/`](./labs/frameworks/vue/vue3-axios-msw/).

## Author & License

Maintained by [trunganhvu](https://github.com/trunganhvu).  
Licensed under the [MIT License](./LICENSE).
