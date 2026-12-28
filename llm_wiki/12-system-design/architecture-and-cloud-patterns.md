# Architecture & Cloud Patterns

[<- Back to System Design](./README.md) | [Master Index](../README.md)

Reference guide for service decomposition, distributed data consistency, cloud VPC networking, cloud security posture, resilience mechanisms, and observability.

## 1. Service Decomposition & Communication Styles

| Architecture | Strengths | Weaknesses | Best Fit |
|---|---|---|---|
| **Modular Monolith** | Simple deploy, local ACID transactions, easy refactors, low latency | Single scaling unit, shared runtime blast radius | Early/mid products and small-to-medium engineering teams |
| **Microservices** | Independent deploy/scale, polyglot stacks, fault isolation | Network latency, distributed transactions, ops/observability overhead | Large orgs with stable bounded contexts and distinct scaling needs |
| **Event-Driven** | Temporal decoupling, spike buffering, replayable audit stream | Eventual consistency, harder distributed tracing/debugging | Cross-service async workflows ([`../../microservices/KafkaVsRabbitMQ.md`](../../labs/architecture/microservices/KafkaVsRabbitMQ.md)) |

### Edge, Gateway & Distributed Consistency

- **API Gateway / BFF (Backend for Frontend)**: Terminate TLS, validate JWT/OIDC tokens, apply per-route rate limits, aggregate downstream responses, and inject correlation IDs ([`../../spring%20boot/spring-boot-all/spring-cloud-gateway/`](../../labs/frameworks/spring-boot/spring-boot-all/spring-cloud-gateway/)).
- **Transactional Outbox**: Commit domain state and an `outbox` event row inside one local DB transaction; a relay (polling or CDC via Debezium) publishes to Kafka/RabbitMQ so DB writes and events never diverge.
- **Saga Pattern**: Replace fragile 2PC distributed locks across microservices with local transactions plus **compensating actions** (choreography via events for simple chains; orchestration via state machine/Temporal for complex multi-step flows).
- **Service-to-service calls**: Keep synchronous fan-out shallow, pass deadlines, and prefer async messaging for non-blocking side effects (see [`../../spring%20boot/Service%20Call%20Services.md`](../../labs/frameworks/spring-boot/Service%20Call%20Services.md)).

## 2. Cloud VPC & Multi-AZ 3-Tier Networking (AWS)

Grounded in [`../../aws/AwsForBeginner.md`](../../labs/devops/aws/AwsForBeginner.md): an **Amazon VPC** spans a single Region (`10.0.0.0/16` = 65,536 IPs). Each **Subnet** sits inside one **Availability Zone (AZ)**, and AWS reserves **5 IP addresses** per subnet (network, router `.1`, DNS `.2`, future `.3`, broadcast).

```text
Region (VPC 10.0.0.0/16)
├── AZ-a: Public Subnet (ALB / NAT GW) -> Private App Subnet (ECS/EC2/EKS) -> Private DB Subnet (RDS)
└── AZ-b: Public Subnet (ALB / NAT GW) -> Private App Subnet (ECS/EC2/EKS) -> Private DB Subnet (RDS)
```

| Networking Component | Placement / Scope | Key Role |
|---|---|---|
| **Internet Gateway (IGW)** | VPC + public route (`0.0.0.0/0 -> igw-...`) | Bidirectional internet access for resources with public IPs |
| **NAT Gateway** | Public subnet (Elastic IP) + private route | Outbound-only internet for private subnets (patches/external APIs) |
| **Egress-Only IGW** | VPC (IPv6) | Outbound-only IPv6 equivalent of NAT |
| **Gateway VPC Endpoint** | Route table (S3, DynamoDB) | Free private AWS-backbone routing; eliminates NAT data-transfer charges |
| **Interface Endpoint (PrivateLink)** | ENI inside private subnet | Private access to ECR, Secrets Manager, SQS, or partner SaaS |
| **VPC Peering vs Transit Gateway** | Multi-VPC / hybrid routing | Peering is 1-to-1 non-transitive; Transit Gateway is hub-and-spoke for many VPCs + VPN/Direct Connect |

### Security Groups vs Network ACLs (NACLs)

| Dimension | Security Group (SG) | Network ACL (NACL) |
|---|---|---|
| Attachment | ENI / resource (EC2, ALB, RDS, Lambda) | Subnet boundary (all ENIs inside) |
| Statefulness | **Stateful** (return traffic auto-allowed) | **Stateless** (must allow inbound AND outbound ephemeral `1024-65535`) |
| Rule model | **Allow only** (implicit deny) | **Allow & Deny** (lowest rule number wins) |
| Reference style | Can chain SG IDs (`app-sg -> db-sg`) | CIDR blocks only |

## 3. Cloud Security Pillars & Shared Responsibility

- **Shared Responsibility Model**: Cloud provider secures the **infrastructure ("security OF the cloud")**—physical data centers, host hypervisors, managed service patching. Customers secure **workloads ("security IN the cloud")**—IAM policies, network rules, OS/container images, encryption keys, and application code.
- **Core operational pillars**: **Manage Access** (least-privilege IAM, short-lived STS/IRSA roles, MFA, OIDC), **Protect Data** (TLS in transit, KMS encryption at rest, secret managers, backups), and **Gain Insights** (CloudTrail, VPC Flow Logs, Reachability Analyzer, CSPM/compliance checks).

## 4. Resilience & Fault-Isolation Patterns

- **Timeouts**: Always configure connect and read timeouts on every network call; missing timeouts exhaust thread pools under brownouts.
- **Retries with exponential backoff + jitter**: Retry only **idempotent** operations and transient failures (`429`, `502`, `503`, `504`); cap attempts to prevent retry storms.
- **Circuit Breaker**: Stop calling failing dependencies after an error-rate threshold and fail fast / degrade gracefully ([`../../spring%20boot/spring-boot-all/spring-boot-circuit-breaker/`](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-circuit-breaker/)).
- **Bulkheads**: Isolate thread pools, connection pools, and queues per dependency so one slow downstream service cannot starve unrelated endpoints.

## 5. Observability & Diagnostics

- **Three pillars**: **Metrics** (Prometheus/Grafana — RED: Rate/Errors/Duration for services; USE: Utilization/Saturation/Errors for infra), **Logs** (structured JSON + ELK/CloudWatch Agent, never blocking app threads), and **Traces** (OpenTelemetry `trace_id` propagated across HTTP and Kafka/SQS headers).
- **Network diagnostics**: Enable **VPC Flow Logs** for accepted/rejected traffic auditing and run **Reachability Analyzer** to validate route-table, SG, and NACL paths before blaming application code.

## Cross-References

- [Fundamentals & Scaling](./fundamentals-and-scaling.md)
- [04 — DevOps: Cloud, IaC & Observability](../04-devops/cloud-iac-observability.md)
- [05 — DevSecOps: Cloud, Container & IAM Security](../05-devsecops/cloud-container-iam-security.md)
- [08 — SDLC: Architecture, Testing & Code Review](../08-sdlc/architecture-testing-and-review.md)
