# Testing & Agentic Automation

> Guide to modern E2E browser testing (Playwright vs Cypress vs Selenium), automated API and mock testing (Postman/Newman, REST Assured, MSW), and reliable AI agentic automation using MCP and tool-use guardrails.

[Domain Index](./README.md) | [Master Index](../README.md)

## E2E Browser Automation: Playwright vs Cypress vs Selenium

| Dimension | Playwright | Cypress | Selenium (WebDriver) |
|---|---|---|---|
| **Architecture** | Out-of-process CDP/WebSocket protocol | Runs inside browser event loop | W3C WebDriver HTTP commands per action |
| **Auto-Waiting & Flakiness** | Built-in actionability checks across frames/tabs | Built-in retry-ability (single-origin limits eased recently) | Requires explicit `WebDriverWait` |
| **Multi-Tab / Auth / Network** | Native multi-tab, multi-origin, network intercept | Limited multi-tab support | Supported via window handles; no native network stubbing |
| **Languages** | TypeScript/JS, Python, Java, .NET | TypeScript/JS only | Java, Python, C#, JS, Ruby |
| **Best Fit** | Modern web apps, fast parallel CI suites | Frontend dev-centric component/E2E in JS | Legacy enterprise grids, broad JVM/multi-lang teams |

```typescript
// Playwright deterministic E2E test pattern (role locators + network-ready assertions)
import { test, expect } from '@playwright/test';

test('user can filter vehicles and view details', async ({ page }) => {
  await page.goto('/makes');
  await page.getByRole('textbox', { name: 'Search makes' }).fill('Toyota');
  await expect(page.getByRole('listitem')).toContainText(['Toyota']);
});
```

## API & Contract Test Automation

- **Postman + Newman**: Convert interactive collections (such as the multi-iteration collection workflow in [01.ManualTest.md](../../labs/testing/manual-testing/01.ManualTest.md)) into headless CI checks:
  ```bash
  newman run collection.json -e staging.env.json --reporters cli,junit --reporter-junit-export results.xml
  ```
- **REST Assured / Spring MockMvc / WebTestClient**: Fluent JVM assertions for Spring Boot REST & WebFlux services ([spring-boot-test](../../labs/frameworks/spring-boot/spring-boot-all/spring-boot-test/), [microservice-webflux](../../labs/frameworks/spring-boot/demo/microservice-webflux/)).
- **JUnit 5 + Mockito (AAA) & Spring Boot Slices + Testcontainers**: Structure unit tests with **Arrange-Act-Assert**; pair `@WebMvcTest` / `@DataJpaTest` slices with **Testcontainers** so SQL/Flyway/lock/Redis behavior runs against real ephemeral containers rather than H2 approximations.
- **7 Common Causes of Flaky Selenium Tests**: (1) fixed `sleep()` instead of `WebDriverWait`, (2) stale element refs after DOM re-render, (3) brittle CSS/XPath locators, (4) shared mutable test data across parallel runs, (5) viewport/animation/overlay timing races, (6) third-party network/API instability, and (7) driver/browser version drift.
- **Mock Service Worker (MSW)**: Intercepts `fetch`/Axios at the Service Worker or Node level so frontend tests run offline against realistic HTTP responses without fragile Axios monkey-patching — see [vue3-axios-msw](../../labs/frameworks/vue/vue3-axios-msw/) and [handlers.js](../../labs/frameworks/vue/vue3-axios-msw/src/mocks/handlers.js).
- **Contract Testing (Pact / OpenAPI Schema Validation)**: Verify consumer expectations against provider schemas in CI to catch breaking API changes without spinning up full staging environments.

## Agentic Automation & Model Context Protocol (MCP)

Agentic automation pairs LLM planning with deterministic software tools rather than brittle UI/RPA scripts when inputs are unstructured (triage, code migration, document extraction, incident enrichment).

### MCP & Tool-Use Architecture

- **MCP (Model Context Protocol)**: Standardizes how AI hosts/agents discover and invoke **Tools** (side-effecting or query functions with JSON Schemas), **Resources** (read-only context URIs), and **Prompts**.
- **Deterministic vs Agentic Boundary**:
  - Use **plain deterministic code** for routing, retries, status-code checks, schema validation, and fixed transforms.
  - Use **LLM tool calls** strictly for judgment calls (classification, summarization, unstructured extraction, planning).

### Safety & Reliability Patterns for Agentic Workflows

| Control | Purpose | Implementation Pattern |
|---|---|---|
| **Least-Privilege Tool Scopes** | Prevent accidental/injected destructive actions | Separate read-only tools from write/delete tools; require approval gates for mutations |
| **Strict Typed Schemas** | Eliminate malformed tool arguments | Validate every tool input/output with JSON Schema, Pydantic, or Zod |
| **Bounded Execution** | Stop runaway token/compute loops | Enforce `max_steps`, per-tool timeouts, and idempotency keys |
| **Audit & Observability** | Debug non-deterministic agent trajectories | Trace every prompt, tool call, latency, token count, and final outcome |
| **Human-in-the-Loop (HITL)** | Safe progressive autonomy | Run shadow/dry-run mode first, then require human sign-off on high-impact writes |

## Best Practices & Common Pitfalls

- **Best Practice**: Use semantic, user-facing locators (`getByRole`, `getByLabel`, `data-testid`) in Playwright/Cypress instead of brittle CSS/XPath selectors tied to DOM layout.
- **Best Practice**: Seed test state via API/DB fixtures or MSW handlers before UI tests rather than clicking through login/setup screens on every test case.
- **Pitfall — Fixed `sleep(5000)` Waits**: Arbitrary sleeps slow CI suites and still flake under CPU load; always wait on deterministic UI/network conditions.
- **Pitfall — Using Agents Where a Script Suffices**: Replacing a 20-line deterministic Python/SQL ETL script with an LLM agent adds latency, cost, and non-determinism for zero benefit.
- **Pitfall — Unsandboxed Agent Shell/DB Access**: Granting an autonomous workflow unrestricted write credentials without human approval or dry-run validation risks catastrophic data loss.

## Cross-References

- [Scripting, Build & Workflow Automation](./scripting-build-and-workflow.md)
- [SDLC Architecture, Testing & Code Review](../08-sdlc/architecture-testing-and-review.md)
- [AI Testing, Evals & Governance](../09-aidlc/ai-testing-evals-governance.md)
- [Spec-Driven AI Coding & BMAD](../09-aidlc/spec-driven-and-bmad.md)
