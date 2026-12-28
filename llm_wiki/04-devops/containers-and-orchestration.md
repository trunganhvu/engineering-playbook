# Containers & Orchestration

[<- Back to 04 — DevOps](./README.md) | [Master Index](../README.md)

Containers package an application and its runtime dependencies into an immutable OCI image so behavior stays consistent from a developer laptop to production clusters. Orchestrators schedule those containers across nodes, manage service discovery, inject secrets, and self-heal failed workloads.

## 1. Docker Architecture & Image Optimization

### Multi-Stage Builds + `jlink` Custom JRE

Multi-stage builds separate build tools (compilers, Maven/npm caches) from the runtime image, slashing attack surface and image pull times. For Java/Spring Boot services, [`../../docker/spring-boot/spring-maven-jlink/Dockerfile`](../../labs/devops/docker/spring-boot/spring-maven-jlink/Dockerfile) demonstrates shrinking the JRE itself using `jdeps` + `jlink`:

```dockerfile
# Stage 1: Build JAR and craft minimal JRE
FROM maven:3.9.9-eclipse-temurin-17-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src/ src/
RUN mvn package -DskipTests && jar xf target/*.jar
RUN jdeps --ignore-missing-deps -q --recursive --multi-release 17 \
    --print-module-deps --class-path 'BOOT-INF/lib/*' target/*.jar > deps.info
RUN jlink --add-modules $(cat deps.info),java.base,java.logging,java.sql \
    --compress 2 --no-header-files --no-man-pages --output /custom_jre

# Stage 2: Minimal runtime image
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
ENV JAVA_HOME=/custom_jre
ENV PATH="${JAVA_HOME}/bin:${PATH}"
COPY --from=build /custom_jre $JAVA_HOME
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
```

### Layer Caching & `.dockerignore` Checklist

1. Copy dependency manifests (`pom.xml`, `package-lock.json`, `requirements.txt`) **before** `COPY src/ src/` so dependency layers stay cached across code edits.
2. Add `.git`, `target/`, `node_modules/`, `.env`, and IDE folders to `.dockerignore` to prevent cache invalidation and secret leaks in build context.
3. Run runtime processes as a non-root user (`USER 10001:10001`); see [Cloud, Container & IAM Security](../05-devsecops/cloud-container-iam-security.md).
4. **Use exec-form `CMD` / `ENTRYPOINT` for PID 1**: Shell form (`CMD java -jar app.jar`) wraps the app under `/bin/sh`, swallowing `SIGTERM` during rolling updates and forcing hard `SIGKILL` after timeout; prefer `ENTRYPOINT ["java", "-jar", "/app/app.jar"]` (or add `tini`).
5. **Single-VPS Production Pattern**: Pair Docker Compose behind **Nginx reverse proxy** (TLS + **Blue-Green** upstream port swap on deploy) for lean low-cost services before adopting Kubernetes.

## 2. Docker CLI & Compose Cheat-Sheet

```bash
# Build, tag, and inspect image layers
docker build -t my-api:1.0.0 .
docker history my-api:1.0.0

# Compose v2 lifecycle (from repo stacks like docker/spring-postgresql, docker/fastapi)
docker compose up -d --build
docker compose logs -f api
docker compose ps
docker compose down -v          # stops containers and removes named volumes

# Ephemeral debugging inside running container
docker exec -it <container_id> sh
docker stats --no-stream
```

### Docker Networking & Storage Quick Reference

| Mechanism | Purpose | Key Behavior |
|---|---|---|
| Bridge network (default/custom) | Single-host container-to-container DNS | Custom bridge provides automatic DNS (`http://mysql:3306`) |
| Host network | Shares host network stack directly | Zero NAT overhead, no port isolation |
| Named volume | Persistent DB/state storage managed by Docker | Survives container recreation (`mysql-db:/var/lib/mysql`) |
| Bind mount | Maps host directory into container | Ideal for dev hot-reload and config injection (`./prometheus.yml`) |

## 3. Orchestration: Docker Swarm vs Kubernetes

| Dimension | Docker Swarm | Kubernetes (K8s) |
|---|---|---|
| Setup & operational complexity | Low (`docker swarm init`, built into Docker Engine) | High (control plane, etcd, CNI, ingress, RBAC) |
| Definition format | `docker-compose.yml` / `docker service` CLI | Declarative YAML manifests, Helm charts, Kustomize |
| Scaling & self-healing | `docker service scale`, replica reconciliation | ReplicaSets, Deployments, HPA/VPA, liveness/readiness probes |
| Secrets & config | Encrypted Swarm `secret` mounted at `/run/secrets/` | `Secret` (base64 + KMS encryption-at-rest) & `ConfigMap` |
| Service discovery & ingress | Built-in routing mesh + VIP load balancing | `Service` (ClusterIP/NodePort/LB) + Ingress / Gateway API |
| Best fit | Small teams, edge nodes, quick Compose-to-cluster | Production multi-team platforms, cloud-native workloads |

### Docker Swarm Operational Flow

Synthesized from [`../../docker/docker-swarm/simple-demo/README.md`](../../labs/devops/docker/docker-swarm/simple-demo/README.md):

```bash
docker swarm init
echo "mypassword123" | docker secret create db_password -
docker service create --name web_demo --replicas 2 -p 8080:80 --secret db_password nginx
docker service scale web_demo=5
docker service ps web_demo
```

## 4. Kubernetes Core Building Blocks & Cheat-Sheet

| Resource | Role |
|---|---|
| `Pod` | Smallest deployable unit (1+ tightly coupled containers sharing network/storage) |
| `Deployment` | Manages stateless Pod `ReplicaSet`s, rolling updates, and rollbacks |
| `StatefulSet` | Ordered, sticky-identity Pods with dedicated PVCs (databases, Kafka) |
| `Service` | Stable virtual IP + DNS name fronting a Pod label selector |
| `Ingress` / `HTTPRoute` | L7 HTTP/HTTPS routing, TLS termination, host/path rules |
| `Helm` | Package manager templating K8s manifests into versioned charts |

```bash
# Context, workloads, and debugging
kubectl get pods -A -o wide
kubectl describe pod <pod-name> -n <ns>
kubectl logs -f deploy/<name> --previous
kubectl rollout status deploy/<name>
kubectl rollout undo deploy/<name>

# Helm chart deployment
helm upgrade --install my-app ./chart -n prod --create-namespace -f values-prod.yaml
```

## 5. Best Practices & Common Pitfalls

- **Use service DNS names, not `localhost`, inside Compose/K8s**: As highlighted in [`../../devops/prometheus_mysql/README.md`](../../labs/devops/observability/prometheus_mysql/README.md), containers reach siblings via service name (`mysql:3306`, `prometheus:9090`), never `localhost`.
- **Always define CPU/memory `requests` and `limits` in Kubernetes**: Unbounded containers risk noisy-neighbor CPU throttling or node-wide OOMKills.
- **Configure separate `readinessProbe` and `livenessProbe`**: Failing readiness removes a Pod from Service endpoints gracefully; failing liveness restarts the container.
- **Avoid `latest` tags in `Deployment` manifests**: `imagePullPolicy` ambiguity can leave nodes running mismatched image versions.
- **Know the K8s request path**: External traffic flows `DNS -> LB/Ingress -> Service (kube-proxy/IPVS/eBPF) -> Ready Pod endpoint`; debug broken traffic layer by layer (`kubectl get endpoints`, `describe ingress`, pod readiness).

## 6. Repository References

- [`../../docker/README.md`](../../labs/devops/docker/README.md) — Index of Node.js, NestJS, Angular, Vue, React, Java, Spring Boot, Flask, and Django container templates.
- [`../../docker/fastapi/Dockerfile`](../../labs/devops/docker/fastapi/Dockerfile) and [`../../docker/fastapi/docker-compose.yml`](../../labs/devops/docker/fastapi/docker-compose.yml) — Python FastAPI containerization.
- [`../../docker/spring-boot/spring-maven-jlink/Dockerfile`](../../labs/devops/docker/spring-boot/spring-maven-jlink/Dockerfile) — Multi-stage Spring Boot + `jdeps` + `jlink` image.
- [`../../docker/spring-postgresql/compose.yaml`](../../labs/devops/docker/spring-postgresql/compose.yaml) — Full-stack Spring Boot + PostgreSQL Compose template.
- [`../../docker/docker-swarm/simple-demo/README.md`](../../labs/devops/docker/docker-swarm/simple-demo/README.md) and [`../../docker/docker-swarm/simple-loadbalancer/nginx.conf`](../../labs/devops/docker/docker-swarm/simple-loadbalancer/nginx.conf) — Swarm secrets, auto-heal, scaling, and Nginx load balancing.
