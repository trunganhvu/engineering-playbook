# 02 — Frameworks (Frontend & Backend)

> [Wiki Home](../README.md) / **Frameworks**

Engineering reference covering modern web UI frameworks, state/data-fetching patterns, and production backend application stacks across JVM, Python, Node.js, Go, Rust, and .NET, grounded in this repository's hands-on projects.

## Topic Pages

| Page | Scope | Repo Cross-References |
|---|---|---|
| [Frontend Frameworks](./frontend-frameworks.md) | React, Next.js 15 App Router, Vue 3 Composition API/Pinia/MSW, Angular, Svelte, Tailwind CSS | [vuejs/](../../vuejs/), [ai_editor/nextjs15-starter/](../../ai_editor/nextjs15-starter/), [docker/react/](../../docker/react/), [docker/angular/](../../docker/angular/) |
| [Backend Frameworks](./backend-frameworks.md) | Spring Boot 3 (JPA, WebFlux, Keycloak, Actuator), FastAPI, Django, Express/NestJS, Gin/Fiber, Axum, .NET | [spring%20boot/](../../spring%20boot/), [docker/fastapi/](../../docker/fastapi/), [docker/django/](../../docker/django/), [microservices/](../../microservices/) |

## Full-Stack Decision Matrix

| Layer | Rapid Prototyping / AI-Native | Enterprise / Large Teams | High-Throughput Low Latency |
|---|---|---|---|
| **Frontend** | Next.js 15 + Tailwind CSS + shadcn/Radix | Angular 17+ or React + TypeScript | SvelteKit / Astro (minimal client JS) |
| **SPA / Dashboard** | Vue 3 + Vite + Pinia + PrimeVue | React + TanStack Query + TypeScript | SolidJS / Vue 3 Vapor |
| **API / BFF** | FastAPI (Python) or Next.js Route Handlers | Spring Boot 3 (Java/Kotlin) or .NET 8 | Go (Gin/Fiber) or Rust (Axum) |
| **Admin / CRUD** | Django + DRF | Spring Boot + Spring Data JPA | NestJS + Prisma / Drizzle |

## Cross-Cutting Architecture Rules

1. **Separate API clients from UI components**: Centralize Axios/fetch instances, auth token refresh interceptors, and normalized error handling in a service layer (see [vuejs/vue3-axios-msw/](../../vuejs/vue3-axios-msw/)).
2. **Enforce layered boundaries on the backend**: Controllers handle HTTP serialization/validation, Services own business logic and `@Transactional` boundaries, Repositories own persistence ([Service%20Call%20Services.md](../../spring%20boot/Service%20Call%20Services.md)).
3. **Containerize consistently**: Pair frontend static builds (Nginx multi-stage Dockerfiles) with stateless backend containers ([docker/](../../docker/)).

## Related Domains

- [01 — Programming Languages](../01-programming-languages/README.md)
- [03 — Database](../03-database/README.md)
- [05 — DevSecOps](../05-devsecops/README.md)
- [08 — SDLC](../08-sdlc/README.md)
- [11 — UI Design Systems](../11-ui-design-system/README.md)
