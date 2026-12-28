# 05 — DevSecOps

[<- Back to Master Index](../README.md)

DevSecOps embeds security engineering directly into the CI/CD lifecycle, application design, container supply chain, identity boundaries, and cloud infrastructure—shifting verification left while maintaining continuous runtime defense.

## Topic Guides

| Topic | Focus Areas | Primary Repo References |
|---|---|---|
| [Pipeline & Application Security](./pipeline-and-appsec.md) | Shift-left CI gates, SAST/DAST/SCA, SonarQube, SBOM & Cosign, OWASP Top 10, secrets & PII log masking | [`../../spring%20boot/spring-boot-all/spring-boot-sonarqube/pom.xml`](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-sonarqube/pom.xml), [`../../java/Vulnerability%20Inner%20Class%20Containing%20Sensitive%20Data.md`](../../labs/languages/java/Vulnerability%20Inner%20Class%20Containing%20Sensitive%20Data.md) |
| [Cloud, Container & IAM Security](./cloud-container-iam-security.md) | Zero Trust, OAuth2/OIDC/Keycloak, non-root/distroless containers, Trivy, K8s RBAC/NetworkPolicy, AWS SG vs NACL, OPA/Kyverno | [`../../spring%20boot/spring-boot-3-keycloak-integration/README.md`](../../references/spring-boot-3-keycloak-integration/README.md), [`../12-system-design/architecture-and-cloud-patterns.md`](../12-system-design/architecture-and-cloud-patterns.md) |

## Defense-in-Depth Lifecycle

```text
IDE Pre-Commit (Secrets/Lint) -> CI (SAST + SCA + SBOM + Image Scan + Sign) -> Admission Policy (OPA/Kyverno) -> Runtime (Zero Trust + RBAC + Audit Logs)
```

## Related Wiki Sections

- [04 — DevOps](../04-devops/README.md) — Git workflows, Jenkins/GitLab CI pipelines, Docker multi-stage builds, and cloud observability.
- [02 — Frameworks](../02-frameworks/README.md) — Spring Security, Keycloak, API gateways, and backend hardening.
- [08 — SDLC](../08-sdlc/README.md) — Code review checklists, quality gates, and incident response.
- [12 — System Design: Architecture & Cloud Patterns](../12-system-design/architecture-and-cloud-patterns.md) — Shared responsibility, cloud security pillars, subnet isolation, Security Groups, and NACLs.
