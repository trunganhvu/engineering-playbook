# 04 — DevOps

[<- Back to Master Index](../README.md)

DevOps bridges software development and production operations through version control, automated build/release pipelines, containerization, infrastructure as code, and full-stack observability. This domain synthesizes the repository's hands-on notes and templates across Git, Jenkins, GitLab CI, Docker, Docker Swarm, AWS, Prometheus/Grafana, and ELK into concise engineering references.

## Topic Guides

| Topic | Focus Areas | Primary Repo References |
|---|---|---|
| [Linux, Git & CI/CD](./linux-git-cicd.md) | Shell workflows, Git internals/branching/recovery, SSH setup, Jenkins & GitLab CI pipelines | [`../../git/`](../../labs/devops/git/), [`../../cicd/`](../../labs/devops/cicd/) |
| [Containers & Orchestration](./containers-and-orchestration.md) | Multi-stage Dockerfiles, `jlink` slim JREs, Docker Compose stacks, Swarm vs Kubernetes | [`../../docker/`](../../labs/devops/docker/), [`../../docker/docker-swarm/`](../../labs/devops/docker/docker-swarm/) |
| [Cloud, IaC & Observability](./cloud-iac-observability.md) | AWS compute/storage/network fundamentals, Terraform & Ansible, GitOps, Prometheus/Grafana & ELK | [`../../aws/`](../../labs/devops/aws/), [`../../devops/`](../../labs/devops/observability/), [`../../elasticsearch/`](../../labs/databases/elasticsearch/) |

## DevOps Delivery Loop

```text
Code & Git Flow -> CI (Build, Test, Scan, Artifact) -> Container Registry -> IaC / GitOps Deploy -> Metrics & Logs (Observe -> Feedback)
```

## Related Wiki Sections

- [05 — DevSecOps](../05-devsecops/README.md) — Pipeline security gates, SAST/SCA, container hardening, IAM, and Zero Trust.
- [02 — Frameworks](../02-frameworks/README.md) — Containerized Spring Boot, FastAPI, Django, Angular, React, and Vue templates.
- [03 — Database](../03-database/README.md) — Containerized MySQL/PostgreSQL replication, Redis Sentinel, and Elasticsearch.
- [10 — Automation](../10-automation/README.md) — Build scripts, task runners, and workflow automation.
- [12 — System Design](../12-system-design/README.md) — Distributed scalability, AWS VPC networking, resilience, and cloud architecture patterns.
