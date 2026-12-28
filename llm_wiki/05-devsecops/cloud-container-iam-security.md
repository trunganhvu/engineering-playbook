# Cloud, Container & IAM Security

[<- Back to 05 — DevSecOps](./README.md) | [Master Index](../README.md)

Securing cloud-native platforms requires Zero Trust identity verification, minimal hardened container images, least-privilege Kubernetes and cloud IAM, layered VPC network controls, and automated policy-as-code enforcement.

## 1. Zero Trust & Identity Federation (OAuth2, OIDC, Keycloak)

Zero Trust replaces implicit network trust ("inside the VPC = safe") with continuous verification: **explicitly verify identity/device/context, enforce least-privilege access, and assume breach**.

| Protocol / Concept | Primary Purpose | Key Artifacts |
|---|---|---|
| **OAuth 2.0** | Delegated authorization | Access Token (JWT or opaque), Refresh Token, Scopes |
| **OpenID Connect (OIDC)** | Authentication layer on OAuth 2.0 | ID Token (JWT), `/userinfo`, `.well-known/openid-configuration` |
| **Authorization Code + PKCE** | Recommended flow for SPAs & mobile/web apps | `code_verifier` / `code_challenge` (replaces deprecated Implicit flow) |
| **Client Credentials** | Machine-to-machine service auth | `client_id` + `client_secret` (or mTLS / private_key_jwt) |

### Keycloak + Spring Boot 3 Integration Pattern

Synthesized from [`../../spring%20boot/spring-boot-3-keycloak-integration/README.md`](../../references/spring-boot-3-keycloak-integration/README.md) and [`../../spring%20boot/spring-boot-all/spring-cloud-gateway/README.md`](../../labs/frameworks/spring-boot/spring-boot-all/spring-cloud-gateway/README.md):

- **Centralized Identity Provider**: Run Keycloak (backed by PostgreSQL) to manage realms, clients, RBAC roles, and MFA outside application code.
- **Resource Server Validation**: Backend APIs and Spring Cloud Gateway validate JWT signatures against Keycloak's JWKS endpoint (`issuer-uri` / `jwk-set-uri`), enforcing role claims without storing session state.

## 2. Container & Kubernetes Hardening

### Image & Runtime Checklist

1. **Minimal / Distroless / `jlink` Base Images**: Strip package managers (`apk`, `apt`) and shells where possible; see [`../../docker/spring-boot/spring-maven-jlink/Dockerfile`](../../labs/devops/docker/spring-boot/spring-maven-jlink/Dockerfile).
2. **Vulnerability Scanning with Trivy**:

```bash
# Fail CI if HIGH or CRITICAL OS/library CVEs are found in image
trivy image --exit-code 1 --severity HIGH,CRITICAL --ignore-unfixed my-api:1.0.0
# Scan IaC (Terraform/K8s/Dockerfile) for misconfigurations
trivy config ./infra
```

3. **Hardened Kubernetes `securityContext`**:

```yaml
securityContext:
  runAsNonRoot: true
  runAsUser: 10001
  readOnlyRootFilesystem: true
  allowPrivilegeEscalation: false
  capabilities:
    drop: ["ALL"]
```

### Kubernetes RBAC & NetworkPolicy

- **RBAC**: Bind `Role` / `ClusterRole` to dedicated per-workload `ServiceAccount`s using least-privilege verbs (`get`, `list` only—avoid wildcard `*` on `secrets` or `pods/exec`).
- **Default-Deny `NetworkPolicy`**: Start every namespace with a default-deny ingress/egress policy, then explicitly allow only required service-to-service ports and DNS (`UDP/53`).

## 3. AWS Network Security & Cloud Controls

Synthesized from [`../../aws/AwsForBeginner.md`](../../labs/devops/aws/AwsForBeginner.md) and [12 — System Design: Architecture & Cloud Patterns](../12-system-design/architecture-and-cloud-patterns.md):

| Control | Scope | Stateful? | Rule Semantics | Primary Use Case |
|---|---|---|---|---|
| **Security Group (SG)** | ENI / EC2 / RDS instance | **Yes** (return traffic auto-allowed) | Allow-only rules | Micro-segmentation between app tiers (`ALB -> App -> DB`) |
| **Network ACL (NACL)** | VPC Subnet boundary | **No** (must allow inbound + ephemeral outbound) | Ordered Allow & Deny rules | Subnet-level coarse guardrails, explicit IP blocks |
| **AWS IAM** | Identities, roles, resource policies | N/A (evaluated per API call) | Explicit Deny > Explicit Allow > Implicit Deny | Prefer short-lived **IAM Roles** (STS/IRSA) over long-lived **IAM Users** with static access keys |
| **S3 Hardening** | Bucket policies & public access block | Resource-level | All 4 Block Public Access flags + Versioning | Prevents accidental bucket leaks and destructive overwrites (`aws s3api put-public-access-block`) |
| **WAF & Shield** | CloudFront / ALB edge | L7 inspection | Managed & custom rules | SQLi/XSS filtering, rate limiting, DDoS mitigation |

## 4. Policy-as-Code & Compliance Automation (OPA / Kyverno)

Policy-as-Code prevents misconfigured workloads from entering clusters or clouds by evaluating policies in CI (`conftest`, `checkov`) and at Kubernetes admission time (`OPA Gatekeeper`, `Kyverno`).

```yaml
# Kyverno ClusterPolicy: require non-root containers
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-run-as-nonroot
spec:
  validationFailureAction: Enforce
  rules:
    - name: check-runasnonroot
      match:
        any:
          - resources:
              kinds: ["Pod"]
      validate:
        message: "Containers must set securityContext.runAsNonRoot=true"
        pattern:
          spec:
            securityContext:
              runAsNonRoot: true
```

## 5. Best Practices & Common Pitfalls

- **Never run containers as UID 0 (`root`) or mount `/var/run/docker.sock` in production pods**: Container breakout + root/socket access compromises the entire worker node.
- **Avoid `Action: "*"` / `Resource: "*"` in IAM policies**: Scope actions and resource ARNs strictly, and require `aws:RequestedRegion` or MFA conditions for destructive actions.
- **Do not place databases in public subnets**: Isolate RDS, ElastiCache, and internal microservices in private subnets reachable only via SG references from app-tier SGs.
- **Remember NACLs are stateless**: Forgetting ephemeral outbound ports (`1024-65535`) on a custom NACL silently breaks return traffic.

## 6. Repository & Wiki References

- [`../../spring%20boot/spring-boot-3-keycloak-integration/README.md`](../../references/spring-boot-3-keycloak-integration/README.md) and [`../../spring%20boot/spring-boot-keycloak/pom.xml`](../../labs/frameworks/spring-boot/spring-boot-keycloak/pom.xml) — Local Keycloak + PostgreSQL and Spring Boot OIDC integration.
- [`../../spring%20boot/spring-boot-all/spring-cloud-gateway/README.md`](../../labs/frameworks/spring-boot/spring-boot-all/spring-cloud-gateway/README.md) — Central edge routing layer for microservices security enforcement.
- [`../../docker/spring-boot/spring-maven-jlink/Dockerfile`](../../labs/devops/docker/spring-boot/spring-maven-jlink/Dockerfile) — Minimal JRE image construction reducing runtime CVE surface.
- [12 — System Design: Architecture & Cloud Patterns](../12-system-design/architecture-and-cloud-patterns.md) — Subnets, route tables, NAT/IGW, Security Groups, NACLs, and cloud security posture pillars.
