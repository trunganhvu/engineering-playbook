# Backend Frameworks

> [Wiki Home](../README.md) / [Frameworks](./README.md) / **Backend Frameworks**

Backend frameworks standardize HTTP routing, dependency injection, validation, persistence, security, and observability. This repository includes extensive **Spring Boot 3** modules ([spring%20boot/](../../labs/frameworks/spring-boot/)), **FastAPI** and **Django** Docker templates ([docker/fastapi/](../../labs/devops/docker/fastapi/), [docker/django/](../../labs/devops/docker/django/)), and ELK/observability integrations ([elasticsearch/spring-boot-elk/](../../labs/databases/elasticsearch/spring-boot-elk/)).

## Framework Comparison Matrix

| Framework | Language | Concurrency / I/O | Strengths | Repo Examples |
|---|---|---|---|---|
| **Spring Boot 3** | Java / Kotlin | Servlet (Tomcat + Virtual Threads) or Reactive (WebFlux/Netty) | Mature DI, JPA, Security/OAuth2, Actuator, Spring Cloud | [spring%20boot/](../../labs/frameworks/spring-boot/), [docker/spring-boot/](../../labs/devops/docker/spring-boot/) |
| **FastAPI** | Python 3.12+ | ASGI (`uvicorn` / `asyncio`) | Auto OpenAPI docs, Pydantic v2 validation, ML-ready | [docker/fastapi/](../../labs/devops/docker/fastapi/) |
| **Django + DRF** | Python | WSGI / ASGI | Batteries-included ORM, migrations, admin panel | [docker/django/](../../labs/devops/docker/django/) |
| **NestJS / Express** | TypeScript / JS | Node.js single-threaded event loop | Shared TS DTOs with frontend, modular DI (NestJS) | BFF & real-time APIs |
| **Gin / Fiber** | Go | Goroutine-per-request | Tiny static binaries, predictable low latency | Cloud-native microservices |
| **Axum / Actix-web** | Rust | `tokio` work-stealing async | Maximum throughput, zero-GC, compile-time safety | Proxies & edge APIs |
| **ASP.NET Core** | C# (.NET 8+) | Kestrel async `Task` pipeline | High throughput, Minimal APIs, EF Core, OpenAPI | Enterprise Windows/Linux APIs |

## Spring Boot 3 Deep Dive (Repo Synthesis)

Key production patterns distilled from [spring%20boot/](../../labs/frameworks/spring-boot/):

1. **Service-to-Service Layering** ([Service%20Call%20Services.md](../../labs/frameworks/spring-boot/Service%20Call%20Services.md)):
   - Enforce `Service A -> Service B -> Repository B` rather than `Service A -> Repository B` directly to preserve encapsulation, validation, and transaction boundaries.
   - Use async messaging ([KafkaVsRabbitMQ.md](../../labs/architecture/microservices/KafkaVsRabbitMQ.md)) when decoupling bounded contexts.
2. **JPA `open-in-view` Trap** ([OpenInView.md](../../labs/frameworks/spring-boot/OpenInView.md)):
   - Spring Boot defaults `spring.jpa.open-in-view=true`, holding a DB connection across the entire HTTP request/view render.
   - **Production rule**: Set `spring.jpa.open-in-view: false`, fetch required associations inside `@Transactional(readOnly = true)` via `JOIN FETCH` or DTO projections, and avoid `LazyInitializationException`.
3. **`@Entity(name)` vs `@Table(name)`** ([Entity%20vs%20Table%20Lombok.md](../../labs/frameworks/spring-boot/Entity%20vs%20Table%20Lombok.md)):
   - `@Table(name = "tbl_user")` maps the physical database table (used by SQL / native queries).
   - `@Entity(name = "...")` names the JPQL entity type; avoid renaming `@Entity` unless needed so JPQL class references remain intuitive.
4. **Production Modules in `spring-boot-all/`** ([spring-boot-all/](../../labs/frameworks/spring-boot/spring-boot-all/)):
   - **Resilience & Observability**: `spring-boot-actuator` (`/actuator/health`, Prometheus metrics), `spring-boot-circuit-breaker` (Resilience4j), `spring-boot-aop` / `spring-boot-mask-sensitive-log-annotation-security` (PII log masking).
   - **Persistence & Scale**: `spring-boot-connect-pool-hikari`, `spring-boot-liquibase` (schema migrations), `spring-boot-benchmark-insert/` (batch inserts), `spring-boot-redis-cache`, `spring-batch`.
   - **Security & Cloud**: `spring-boot-3-keycloak-integration/` (OAuth2/OIDC JWT resource server), `spring-cloud-gateway`, `demo/AWS-S3/`, `demo/AWS-SQS/`, `demo/microservice-webflux/`.
5. **Spring Core, Persistence & Operations Checklist**:
   - **Core & Lifecycle**: `@Component` (class-level auto-scan) vs `@Bean` (factory method for third-party types), `@ComponentScan` base-package traps, **Auto-Configuration** (`META-INF/spring/...imports` + `@ConditionalOn*`), **`DispatcherServlet`** request pipeline, **AOP Proxy & `BeanPostProcessor`**.
   - **`@Transactional` Traps**: Self-invocation (`this.method()`) bypasses Spring proxies so no transaction starts; checked exceptions do **not** roll back by default (`rollbackFor = Exception.class`); never set `spring.jpa.hibernate.ddl-auto=update/create` in prod (use Flyway or Liquibase).
   - **JPA vs MyBatis & Pagination**: Use `JpaSpecificationExecutor` / DTO projections for dynamic filtering without leaking entities; choose **MyBatis** when complex dynamic SQL, explicit batch updates, or fine-grained execution-plan control outrank ORM convenience; pick `@GeneratedValue(SEQUENCE)` (batchable) over `IDENTITY` on PostgreSQL/Oracle.
   - **Integrations & Jobs**: Spring Event / `@TransactionalEventListener(phase = AFTER_COMMIT)`, **Spring Kafka / Spring AMQP**, **Quartz Cluster** (JDBC-backed distributed scheduling), rotating refresh tokens in Resource Server, and third-party payment callbacks (e.g., VNPay IPN HMAC verification + idempotency).

```yaml
# Recommended Spring Boot production JPA & graceful shutdown defaults
spring:
  jpa:
    open-in-view: false
    properties:
      hibernate.jdbc.batch_size: 50
      hibernate.order_inserts: true
server:
  shutdown: graceful
```

## FastAPI & Python Backends

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Service API")

class ItemIn(BaseModel):
    name: str
    price_cents: int

@app.post("/items", status_code=201)
async def create_item(payload: ItemIn) -> dict[str, object]:
    if payload.price_cents < 0:
        raise HTTPException(status_code=422, detail="Price must be non-negative")
    return {"created": payload.name, "price_cents": payload.price_cents}
```

- Run in production behind `gunicorn -k uvicorn.workers.UvicornWorker` or multiple `uvicorn` workers ([docker/fastapi/](../../labs/devops/docker/fastapi/)).

## Common Pitfalls

- **N+1 Query Problem in ORMs**: Lazy-loading child collections inside loops triggers `1 + N` SQL queries; inspect SQL logs and use `JOIN FETCH`, `@EntityGraph`, or `select_related`/`prefetch_related` (Django).
- **Lombok `@Data` on JPA `@Entity`**: Generates `equals`/`hashCode` using mutable fields and `toString()` touching lazy collections; prefer `@Getter`/`@Setter` + ID-based `equals`/`hashCode`.
- **Missing timeouts on HTTP clients**: Always configure connect and read timeouts on `RestClient`/`WebClient`/`httpx` to prevent thread/pool exhaustion.

## Related Pages

- [Java (JDK 8–21+ LTS)](../01-programming-languages/java.md)
- [RDBMS & SQL](../03-database/rdbms-sql.md)
- [Pipeline & AppSec](../05-devsecops/pipeline-and-appsec.md)
