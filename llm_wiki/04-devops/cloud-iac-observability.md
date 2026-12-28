# Cloud, IaC & Observability

[<- Back to 04 — DevOps](./README.md) | [Master Index](../README.md)

Modern DevOps combines elastic cloud primitives, declarative Infrastructure as Code (IaC), GitOps continuous reconciliation, and the three pillars of observability (metrics, logs, traces) to operate distributed systems reliably.

## 1. Cloud Models & AWS Core Primitives

Synthesized from [`../../aws/AwsForBeginner.md`](../../labs/devops/aws/AwsForBeginner.md):

| Service Model | Provider Manages | Customer Manages | AWS Examples |
|---|---|---|---|
| **IaaS** | Physical hardware, hypervisor, datacenter networking | OS, runtime, patches, app, data, SG rules | EC2, EBS, VPC, S3 |
| **PaaS** | Hardware, OS, runtime, scaling platform | Application code & configuration | Elastic Beanstalk, AWS Lambda, RDS |
| **SaaS** | Entire stack end-to-end | Users, tenant config, data usage | Amazon SES, WorkMail, Jira, Microsoft 365 |

### AWS Global Infrastructure & Core Services

- **Region -> Availability Zone (AZ) -> Local Zone -> Edge Location**: Regions are physically isolated geographic clusters (`>= 3` AZs each for high availability). Local Zones extend compute close to specific metro areas; Edge Locations power CloudFront CDN and Route 53 DNS caching with lower latency.
- **Compute & Containers**: EC2 (AMIs, EBS volumes + snapshots, Security Groups; resize behind Auto Scaling / Target Groups to avoid downtime), Lambda, ECR, ECS, EKS, AWS Fargate.
- **Storage & Database**: S3 (object storage — always enable Versioning + all 4 Block Public Access flags unless intentionally public), EBS (block storage), EFS (shared POSIX), RDS/Aurora (managed SQL), DynamoDB (serverless NoSQL), ElastiCache.
- **Networking & Messaging**: VPC, ALB/NLB, Route 53, CloudFront, NAT Gateway, PrivateLink, Transit Gateway, SQS, SNS, EventBridge, API Gateway.

Repo Spring Boot + AWS integrations: [`../../spring%20boot/demo/AWS-S3/README.md`](../../labs/frameworks/spring-boot/demo/AWS-S3/README.md), [`../../spring%20boot/demo/AWS-SQS/README.md`](../../labs/frameworks/spring-boot/demo/AWS-SQS/README.md), and [`../../spring%20boot/demo/AWS-CLOUDWATCH/README.md`](../../labs/frameworks/spring-boot/demo/AWS-CLOUDWATCH/README.md).

## 2. Infrastructure as Code (IaC) & GitOps

| Tool | Paradigm | Primary Strengths | State Model |
|---|---|---|---|
| **Terraform / OpenTofu** | Declarative provisioning | Multi-cloud HCL, dependency graph, drift detection | Remote state file (S3 + locking) |
| **Ansible** | Procedural/declarative config mgmt | Agentless SSH playbooks, OS hardening, app config | Stateless / idempotent tasks |
| **AWS CDK / Pulumi** | Imperative-to-declarative (SDK) | Loops, types, unit-tested infra in Python/TS/Java | CloudFormation or Pulumi state |
| **Argo CD / Flux** | Kubernetes GitOps | Pull-based continuous sync from Git, drift auto-heal | Git repo as single source of truth |

```bash
# Standard Terraform safe workflow
terraform init
terraform fmt -check && terraform validate
terraform plan -out=tfplan
terraform apply tfplan
```

## 3. Observability: Metrics, Logs & Traces

| Pillar | Purpose | Repo Stack | Key Signals |
|---|---|---|---|
| **Metrics** | Time-series numeric telemetry & alerting | Prometheus + `mysqld-exporter` + Grafana + Spring Boot Actuator | Latency, saturation, error rate, `mysql_up`, JVM heap |
| **Logs** | Structured event records & full-text search | Logback + Logstash + Elasticsearch + Kibana (ELK/EFK), **Grafana Loki**, CloudWatch Agent | Request IDs, stack traces, audit trails |
| **Traces** | End-to-end distributed request timing | OpenTelemetry + Jaeger/**Tempo** + AWS X-Ray | Cross-service spans, downstream DB/HTTP bottlenecks |

> **Loki/Tempo vs ELK**: **Prometheus + Grafana + Loki + Tempo (LGTM)** lowers storage cost by indexing log labels instead of full text (correlating seamlessly by `trace_id`), whereas **ELK/EFK** excels at arbitrary high-cardinality full-text search.

### Prometheus + Grafana + MySQL Exporter Stack

Synthesized from [`../../devops/prometheus_mysql/README.md`](../../labs/devops/observability/prometheus_mysql/README.md) and [`../../devops/prometheus_mysql/docker-compose.yml`](../../labs/devops/observability/prometheus_mysql/docker-compose.yml):

```yaml
# prometheus.yml scrape config inside Docker Compose network
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['prometheus:9090']
  - job_name: 'mysql_exporter'
    static_configs:
      - targets: ['mysql-exporter:9104']
```

Useful PromQL queries from the repo stack:

```promql
mysql_up                                    # 1 if MySQL target is reachable
rate(mysql_global_status_questions[1m])     # Queries per second over 1-minute window
mysql_global_status_threads_connected       # Active DB connections
```

### Spring Boot Actuator + ELK Log Aggregation

- **Health & Metrics Endpoints** ([`../../spring%20boot/spring-boot-all/spring-boot-actuator/README.md`](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-actuator/README.md)): Exposes `/actuator/health`, `/actuator/metrics`, `/actuator/heapdump`, `/actuator/threaddump`, and `/actuator/prometheus`.
- **ELK Stack** ([`../../elasticsearch/README.md`](../../labs/databases/elasticsearch/README.md), [`../../elasticsearch/spring-boot-elk-git/README.md`](../../references/spring-boot-elk-git/README.md)): Ships JSON logs from Spring Boot Logback -> Logstash -> Elasticsearch (port `9200`) -> Kibana (port `5601`).
- **CloudWatch Log Shipping** ([`../../spring%20boot/demo/AWS-CLOUDWATCH/README.md`](../../labs/frameworks/spring-boot/demo/AWS-CLOUDWATCH/README.md)): Prefer writing local log files and forwarding via CloudWatch Agent / Fluent Bit rather than blocking app threads with synchronous SDK log calls.

## 4. Best Practices & Common Pitfalls

- **Never commit `.tfstate` or cloud credentials to Git**: Store Terraform state in an encrypted remote backend (S3 + DynamoDB or native lockfile) and use short-lived OIDC/IAM roles instead of static `accessKey`/`secretKey` pairs.
- **Avoid high-cardinality Prometheus labels**: Never put `user_id`, `request_id`, or raw URLs with IDs into metric labels; unbounded label combinations crash Prometheus TSDB memory.
- **Restrict `/actuator/*` endpoints in production**: Only expose `/actuator/health` and `/actuator/info` publicly; keep `/actuator/env`, `/heapdump`, and `/mappings` behind internal networks or admin auth.
- **Correlate logs and traces via `trace_id`**: Inject a correlation/trace ID in API gateways and propagate it across HTTP headers and SQS/Kafka messages.

## 5. Repository References

- [`../../aws/AwsForBeginner.md`](../../labs/devops/aws/AwsForBeginner.md) — Cloud deployment models, IaaS/PaaS/SaaS, AWS regions/AZs/edge, service catalog, and EC2 basics.
- [`../../devops/prometheus_mysql/README.md`](../../labs/devops/observability/prometheus_mysql/README.md) and [`../../devops/docker_grafana_prometheus/docker-compose.yml`](../../labs/devops/observability/docker_grafana_prometheus/docker-compose.yml) — Monitoring stack templates.
- [`../../elasticsearch/spring-boot-elk-git/README.md`](../../references/spring-boot-elk-git/README.md) and [`../../elasticsearch/elasticsearch-cheatsheet.md`](../../labs/databases/elasticsearch/elasticsearch-cheatsheet.md) — ELK stack and Elasticsearch operational cheatsheet.
- [`../../spring%20boot/demo/AWS-CLOUDWATCH/README.md`](../../labs/frameworks/spring-boot/demo/AWS-CLOUDWATCH/README.md), [`../../spring%20boot/demo/AWS-S3/README.md`](../../labs/frameworks/spring-boot/demo/AWS-S3/README.md), [`../../spring%20boot/demo/AWS-SQS/README.md`](../../labs/frameworks/spring-boot/demo/AWS-SQS/README.md) — Spring Boot AWS integration demos.
- [12 — System Design: Architecture & Cloud Patterns](../12-system-design/architecture-and-cloud-patterns.md) — Multi-AZ VPC networking, Security Groups vs NACLs, resilience, and observability.
