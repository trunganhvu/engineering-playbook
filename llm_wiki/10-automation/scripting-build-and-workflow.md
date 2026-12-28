# Scripting, Build & Workflow Automation

> Cheat-sheet for Bash, PowerShell, and Python CLI automation, build runners (Make, Maven, Gradle, npm), workflow engines (n8n, Zapier, Temporal), and infrastructure automation (Ansible, Terraform).

[Domain Index](./README.md) | [Master Index](../README.md)

## Shell & CLI Automation Comparison

| Tool | Best Environment | Strengths | Key Safety / Strict Flags |
|---|---|---|---|
| **Bash** | Linux/macOS CI runners, containers | Ubiquitous POSIX pipelines, fast process orchestration | `set -euo pipefail`, quote `"$var"` |
| **PowerShell** | Windows workstations & hybrid Azure/AD ops | Object pipelines (`Where-Object`, `Select-Object`), native JSON/CSV | `$ErrorActionPreference = 'Stop'` |
| **Python (`pathlib`, `subprocess`, `typer`)** | Cross-platform CLIs, API/JSON glue, >50 LOC | Strong typing, clean error handling, testable modules | `subprocess.run(..., check=True)` (no `shell=True`) |

```bash
#!/usr/bin/env bash
set -euo pipefail

# Idempotent container build & smoke check helper
IMAGE_TAG="${1:-local}"
docker build -t "app:${IMAGE_TAG}" .
docker run --rm "app:${IMAGE_TAG}" --version
```

```powershell
$ErrorActionPreference = 'Stop'
# Find non-empty Markdown files modified in last 7 days
Get-ChildItem -Path ".\llm_wiki" -Filter "*.md" -Recurse |
  Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-7) -and $_.Length -gt 0 } |
  Select-Object FullName, Length
```

## Build & Task Runners

| Runner | Ecosystem | Core File | Common Commands |
|---|---|---|---|
| **Make** | Polyglot / Docker / DevOps | `Makefile` | `make up`, `make down` (see [Makefile](../../labs/devops/docker/angular/AngularDevs2/Makefile)) |
| **Maven** | Java / Spring Boot | `pom.xml` | `./mvnw clean verify`, `./mvnw -DskipTests package` |
| **Gradle** | Java / Kotlin / Android | `build.gradle` / `.kts` | `./gradlew test`, `./gradlew bootJar` (see [SpringBootOpenAI](../../references/SpringBootOpenAI/)) |
| **npm / pnpm** | Node.js / Frontend | `package.json` | `npm ci`, `npm run lint && npm run build` |

In CI pipelines such as [.gitlab-ci.yml](../../labs/devops/cicd/demo/student-gitlab/.gitlab-ci.yml) and [Jenkinsfile](../../labs/devops/cicd/jenkins-github-spring-maven-docker/spring-maven/Jenkinsfile), always invoke wrapper scripts (`./mvnw`, `./gradlew`) or `npm ci` so builds are reproducible across developer laptops and CI runners.

## Workflow Orchestration: n8n vs Zapier vs Temporal

| Platform | Execution Model | Self-Hosted / Code-First | Ideal Use Cases |
|---|---|---|---|
| **Zapier / Make** | Cloud SaaS no-code trigger -> action | SaaS only | Lightweight marketing/CRM/Slack integrations |
| **n8n** | Visual node workflows + JS/Python code nodes | Self-hostable (Docker), source-available | Internal ops automation, webhook glue, AI tool flows |
| **Temporal** | Durable code-first workflows (Go, Java, TS, Python) | Self-hosted or Temporal Cloud | Mission-critical sagas, long-running retries, payment/order orchestration |
| **Quartz Cluster / Cron + Rundeck** | JDBC-backed clustered scheduler / Day-2 ops UI | Self-hosted | Distributed Java scheduled jobs (single-node execution lock), Ansible + Rundeck self-service runbooks (always make cron jobs idempotent & alert on missed runs) |

## Infrastructure Automation: Ansible vs Terraform

| Dimension | Terraform / OpenTofu | Ansible |
|---|---|---|
| **Primary Role** | Declarative cloud/infra **provisioning** (VPCs, DBs, EKS) | Agentless SSH/WinRM **configuration management** & OS tasks |
| **State Model** | Stateful (`terraform.tfstate` in remote backend + lock) | Stateless execution against inventory |
| **Paradigm** | Immutable infra preferred (replace on drift) | Idempotent modules (`apt`, `template`, `systemd`) on live hosts |
| **Combined Pattern** | Terraform provisions VMs/clusters -> outputs inventory -> Ansible or cloud-init configures runtime |

## Best Practices & Common Pitfalls

- **Best Practice**: Make every automation script **idempotent** — running it twice on the same machine or target state must succeed cleanly without duplicating entries.
- **Best Practice**: Graduate any Bash/PowerShell script exceeding ~80 lines or parsing nested JSON into Python or Go with unit tests.
- **Pitfall — Unquoted Variables & Word Splitting**: Unquoted `$FILE` in Bash breaks on paths with spaces; always quote expansions and use `--` before positional args.
- **Pitfall — Hardcoded Secrets in Pipelines**: Passing plaintext credentials in `Jenkinsfile` or `.gitlab-ci.yml` leaks secrets in logs; inject via masked CI secrets or OIDC short-lived tokens.
- **Pitfall — Non-Idempotent SSH Deploy Loops**: Running `docker run` without stopping/replacing or using Compose/Kubernetes fails on the second deploy (or leaves orphan containers).

## Cross-References

- [Testing & Agentic Automation](./testing-and-agentic-automation.md)
- [Linux, Git & CI/CD](../04-devops/linux-git-cicd.md)
- [Cloud, IaC & Observability](../04-devops/cloud-iac-observability.md)
- [Data Orchestration (Airflow & Dagster)](../07-data-ecosystem/storage-lakehouse-orchestration.md)
