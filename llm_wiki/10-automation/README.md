# Automation

> Practical reference for shell/Python CLI scripting, build and task automation, workflow orchestrators, infrastructure automation, E2E/API test automation, and agentic MCP tool-use workflows.

[Back to Master Index](../README.md)

## Topic Guides

| Topic | Summary | File |
|---|---|---|
| Scripting, Build & Workflow Automation | Bash/PowerShell/Python CLI automation, Make/Maven/Gradle/npm task runners, n8n/Temporal workflows, and Ansible/Terraform infra automation | [scripting-build-and-workflow.md](./scripting-build-and-workflow.md) |
| Testing & Agentic Automation | Playwright/Cypress/Selenium E2E, API testing (Postman/Newman, REST Assured, MSW), and AI agentic automation with MCP & tool safety | [testing-and-agentic-automation.md](./testing-and-agentic-automation.md) |

## Automation Selection Guide

1. **CLI & Repo Tasks**: Use strict Bash/PowerShell scripts or Python (`typer`/`pathlib`) for portable, idempotent developer and CI tooling.
2. **Build & Infrastructure**: Standardize builds with Make/Maven/Gradle/npm wrappers, Terraform for provisioning, and Ansible for host configuration.
3. **Quality & E2E**: Automate API/contract checks (Newman, REST Assured, MSW) and browser journeys (Playwright) in headless CI pipelines.
4. **Agentic Workflows**: Reserve LLM + MCP tool loops for unstructured judgment tasks, guarded by typed schemas, least privilege, and step limits.

## Repository Cross-References

- **CI/CD & Build Automation**: [cicd/demo/student-gitlab/.gitlab-ci.yml](../../labs/devops/cicd/demo/student-gitlab/.gitlab-ci.yml) (Maven + Docker + SSH deploy), [Jenkinsfile](../../labs/devops/cicd/jenkins-github-spring-maven-docker/spring-maven/Jenkinsfile), and [Makefile](../../labs/devops/docker/angular/AngularDevs2/Makefile) (`docker-compose` up/down automation).
- **API Mocking & Frontend Test Automation**: [vue3-axios-msw](../../labs/frameworks/vue/vue3-axios-msw/) ([handlers.js](../../labs/frameworks/vue/vue3-axios-msw/src/mocks/handlers.js)) uses Mock Service Worker (MSW) to intercept HTTP traffic deterministically.
- **Manual-to-Automated QA Transition**: [01.ManualTest.md](../../labs/testing/manual-testing/01.ManualTest.md) covers Postman Collection Runner iterations, regression suites, and Selenium/UI automation targets.

## Related Wiki Domains

- [DevOps — Git, CI/CD & Containers](../04-devops/README.md)
- [SDLC — Architecture, Testing & Code Review](../08-sdlc/architecture-testing-and-review.md)
- [AI-Driven Lifecycle (AIDLC)](../09-aidlc/README.md)
- [Programming Languages — Python](../01-programming-languages/python.md)
