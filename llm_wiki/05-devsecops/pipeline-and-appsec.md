# Pipeline & Application Security

[<- Back to 05 — DevSecOps](./README.md) | [Master Index](../README.md)

Pipeline and application security ("shift-left" AppSec) automates vulnerability detection, dependency auditing, artifact provenance, and secure coding enforcement before code reaches production.

## 1. Security Testing Gates in CI/CD

| Gate Type | Target | Timing in Pipeline | Representative Tools |
|---|---|---|---|
| **Secret Scanning** | Hardcoded keys, tokens, PEMs | Pre-commit & PR push | Gitleaks, TruffleHog, GitHub Secret Scanning |
| **SAST** (Static) | Source code flaws, taint flows | PR / CI build stage | SonarQube, Semgrep, CodeQL |
| **SCA** (Composition) | Vulnerable OSS dependencies (CVEs) | PR / CI build stage | OWASP Dependency-Check, Trivy, Snyk, Dependabot |
| **DAST** (Dynamic) | Running HTTP/API endpoints | Staging / review app | OWASP ZAP, Nuclei |
| **SBOM & Signing** | Dependency inventory & provenance | Release / Registry push | Syft (CycloneDX/SPDX), Cosign (Sigstore), SLSA |

### SonarQube + JaCoCo Maven Quality Gate

Synthesized from [`../../spring%20boot/spring-boot-all/spring-boot-sonarqube/pom.xml`](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-sonarqube/pom.xml):

```bash
# Run unit tests with JaCoCo coverage and push static analysis to SonarQube
./mvnw clean verify sonar:sonar \
  -Dsonar.host.url=https://sonarqube.internal \
  -Dsonar.token="$SONAR_TOKEN"
```

## 2. Supply-Chain Security: SBOM, SLSA & Cosign

- **SBOM (Software Bill of Materials)**: Generate machine-readable inventories (`CycloneDX` or `SPDX`) for every JAR or container image so zero-day CVEs (like Log4Shell) can be queried across deployed services in seconds.
- **SLSA Provenance**: Produce verifiable build attestations proving an artifact was built by an authorized CI workflow from a specific Git commit, not tampered with on a developer workstation.
- **Keyless Signing with Cosign**:

```bash
# Generate CycloneDX SBOM and sign container digest via OIDC
syft ghcr.io/org/api@sha256:... -o cyclonedx-json > sbom.cdx.json
cosign sign --yes ghcr.io/org/api@sha256:...
cosign verify ghcr.io/org/api@sha256:... --certificate-identity-regexp=".*" --certificate-oidc-issuer="https://token.actions.githubusercontent.com"
```

## 3. OWASP Top 10 & API Security Cheat-Sheet

| Risk | Concrete Prevention Pattern |
|---|---|
| **Broken Access Control (A01 / BOLA)** | Enforce object-level ownership checks on every endpoint (`@PreAuthorize`, tenant scope in SQL `WHERE`), never rely on UI hiding |
| **Cryptographic Failures (A02)** | TLS 1.2/1.3 in transit, AES-GCM/KMS at rest, Argon2id/bcrypt for passwords, never MD5/SHA-1 |
| **Injection (A03)** | Parameterized queries (`PreparedStatement` / JPA bind params), strict allowlists for dynamic sort columns |
| **Insecure Design / SSRF (A04 / A10)** | Validate outbound URLs against private/metadata CIDRs (`169.254.169.254`), enforce IMDSv2 on AWS |
| **Security Misconfiguration (A05)** | Disable stack traces in prod responses, restrict `/actuator/*`, remove default creds |
| **Identification & Auth Failures (A07)** | Distinguish `401` (unauthenticated) vs `403` (unauthorized); short-lived JWTs, PKCE, **rotating refresh tokens with reuse detection**, Argon2id/bcrypt password hashing, MFA |
| **Path Traversal (File APIs)** | **Never** validate with raw `path.startsWith(baseDir)` (`/tmp/app-evil` passes `/tmp/app`!); resolve canonical real path (`toRealPath()` / `normalize()`) and verify it starts with `baseDir` **plus trailing path separator** (`Path.startsWith(basePath)` in Java `nio`) |

### Repository Case Study 1: Java Inner-Class Data Exposure

Synthesized from [`../../java/Vulnerability%20Inner%20Class%20Containing%20Sensitive%20Data.md`](../../labs/languages/java/Vulnerability%20Inner%20Class%20Containing%20Sensitive%20Data.md):

- **Vulnerability**: Non-static member inner classes in Java retain an implicit synthetic reference (`this$0`) to the enclosing instance and compile package-private synthetic accessors to read outer `private` fields (e.g., `accountOwnerSSN`, `balance`).
- **Fix**: Avoid non-static inner classes around sensitive state; prefer `private static class` (no outer instance reference) or pass only the minimal required value into a local helper.

### Repository Case Study 2: Role-Aware PII & Log Masking

Synthesized from [`../../spring%20boot/spring-boot-all/spring-boot-mask-sensitive-log-annotation-security/src/main/java/org/anhvt/springbootmasksensitivelogannotationsecurity/annotation/MaskingDataSerializer.java`](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-mask-sensitive-log-annotation-security/src/main/java/org/anhvt/springbootmasksensitivelogannotationsecurity/annotation/MaskingDataSerializer.java):

- **Pattern**: A custom `@MaskingData(allowedRoles = {"ADMIN"})` Jackson `ContextualSerializer` inspects `SecurityContextHolder` authorities at serialization time and masks all but the last 4 characters (`data.replaceAll(".(?=.{4})", "X")`) for unauthorized callers.
- **Takeaway**: Combine DTO-level serialization masking with structured log redaction so sensitive fields (SSN, tokens, PANs) never leak to ELK or CloudWatch.

## 4. Secrets Management Rules

1. **Never store secrets in source files or `application.properties`**: Notice how [`../../spring%20boot/demo/AWS-S3/README.md`](../../labs/frameworks/spring-boot/demo/AWS-S3/README.md) warns where properties sit; in production, inject secrets via IAM Roles for Service Accounts (IRSA), Vault, or AWS Secrets Manager.
2. **Short-lived credentials over static keys**: Use OIDC federation from GitHub Actions / GitLab CI to cloud IAM instead of long-lived access keys.
3. **Automated rotation**: Design apps to reload rotated DB passwords or API keys without manual restarts.

## 5. Best Practices & Common Pitfalls

- **Block merges on critical CVEs with an allowlisted VEX/exception workflow**: Unprioritized scanner noise causes alert fatigue; separate reachable/critical findings from low-severity informational alerts.
- **Verify signatures by immutable `@sha256:...` digest, not mutable tags**: Tags like `:v1.2` can be overwritten after signing.
- **Sanitize errors and logs**: Never log `Authorization` headers, JWTs, or full request bodies unmasked.

## 6. Repository References

- [`../../spring%20boot/spring-boot-all/spring-boot-sonarqube/pom.xml`](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-sonarqube/pom.xml) — Maven SonarQube scanner + JaCoCo coverage configuration.
- [`../../java/Vulnerability%20Inner%20Class%20Containing%20Sensitive%20Data.md`](../../labs/languages/java/Vulnerability%20Inner%20Class%20Containing%20Sensitive%20Data.md) — Java non-static inner class sensitive-data leak analysis and static/local refactoring.
- [`../../spring%20boot/spring-boot-all/spring-boot-mask-sensitive-log-annotation-security/src/main/java/org/anhvt/springbootmasksensitivelogannotationsecurity/annotation/MaskingDataSerializer.java`](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-mask-sensitive-log-annotation-security/src/main/java/org/anhvt/springbootmasksensitivelogannotationsecurity/annotation/MaskingDataSerializer.java) — Annotation-driven Jackson PII masking.
- [`../../cicd/demo/student-gitlab/.gitlab-ci.yml`](../../labs/devops/cicd/demo/student-gitlab/.gitlab-ci.yml) — CI pipeline variables and registry authentication patterns.
