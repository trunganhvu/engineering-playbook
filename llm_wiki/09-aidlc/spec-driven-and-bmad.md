# Spec-Driven AI Coding & BMAD-Method

> Engineering guide to spec-driven AI development, BMAD-Method agent roles and workflows, greenfield vs brownfield context management, document sharding, and IDE context rules.

[Domain Index](./README.md) | [Master Index](../README.md)

## Why Spec-Driven AI Development?

Ad-hoc "vibe coding" (prompting directly into files without persistent specs) breaks down once codebases exceed a few files: agents lose architectural invariants, duplicate helpers, and drift from requirements. **Spec-Driven Development (SDD)** turns persistent Markdown specs (Brief -> PRD -> Architecture -> Sharded Stories) into the shared source of truth across human reviewers and specialized AI agents.

## BMAD-Method Architecture & Agent Roles

Synthesized from [bmad method/portal-project/](../../labs/ai-engineering/bmad-method/portal-project/) and [.bmad-core/user-guide.md](../../labs/ai-engineering/bmad-method/portal-project/.bmad-core/user-guide.md):

| Agent Role | Phase | Core Responsibilities | Primary Output |
|---|---|---|---|
| **Analyst** | Discovery | Brainstorming, market/competitor research, codebase discovery | Project Brief |
| **PM** | Planning | Functional/non-functional requirements, epics, prioritized stories | `docs/prd.md` |
| **UX Expert** | Planning | User flows, screen specs, frontend design prompts | Front-End Spec |
| **Architect** | Planning | Stack selection, data models, APIs, coding standards, source tree | `docs/architecture.md` |
| **PO** | Alignment & Prep | Master checklist validation, alignment checks, document sharding | Sharded `docs/prd/` & `docs/architecture/` |
| **SM (Scrum Master)** | Execution Loop | Drafts next concrete story from sharded epic + architecture + prior notes | `docs/stories/story-*.md` |
| **Dev** | Execution Loop | Sequential task implementation, unit/integration tests, lint/build checks | Code + tests + dev notes |
| **QA** | Verification | Reviews story drafts, performs active refactoring, adds regression tests | QA review notes & gate decision |

### Two-Phase Workflow: Planning vs Core Dev Cycle

1. **Planning Phase (High-Context Models / Web or Planning Agents)**:
   - `Analyst` (Project Brief) -> `PM` (`prd.md`) -> optional `UX Expert` -> `Architect` (`architecture.md`) -> `PO` runs alignment checklist and **shards** `prd.md` and `architecture.md` into focused files.
2. **Core Development Cycle (Agentic IDE)**:
   - `SM` drafts one story with exact file paths, schema snippets, and acceptance criteria -> human approves -> `Dev` implements tasks + tests sequentially and runs validations -> optional `QA` review/refactor -> human verifies regression tests + commits before moving to the next story.

## Greenfield vs Brownfield Workflows

From [working-in-the-brownfield.md](../../labs/ai-engineering/bmad-method/portal-project/.bmad-core/working-in-the-brownfield.md):

| Scenario | Recommended Flow | Context Strategy |
|---|---|---|
| **Greenfield (New App)** | Full Brief -> PRD -> Architecture -> Shard -> Story Loop | Start lean; pin `coding-standards.md`, `tech-stack.md`, `source-tree.md` via `core-config.yaml` |
| **Brownfield (Large Monorepo)** | **PRD-First**: Define enhancement PRD first, then document only affected modules | Avoids wasting tokens documenting unrelated services |
| **Brownfield (Unknown Small Repo)** | **Document-First**: Generate full architecture baseline, then create brownfield PRD | Flatten codebase (`npx bmad-method flatten`) or point 1M-context agent to repo |
| **Post-MVP Iteration** | Add new epic to existing PRD -> shard epic -> update architecture -> resume SM/Dev loop | Keep existing architecture docs synchronized |

## Context & Prompt Engineering in AI IDEs

Examining [core-config.yaml](../../labs/ai-engineering/bmad-method/portal-project/.bmad-core/core-config.yaml), [.cursor/rules/](../../labs/ai-engineering/bmad-method/portal-project/.cursor/rules/), and [.cursorignore](../../references/nextjs15-starter/.cursorignore):

- **Always-Loaded Architectural Anchors (`devLoadAlwaysFiles`)**: Keep a tiny set of high-signal files (`coding-standards.md`, `tech-stack.md`, `source-tree.md`) always in dev-agent context; load story-specific slices on demand.
- **Scoped Rules (`.cursor/rules/*.mdc`)**: Partition persona instructions and tech rules by glob/manual trigger (`@pm`, `@architect`, `@dev`, `@qa`) instead of one bloated global prompt.
- **Index Hygiene (`.cursorignore`)**: Exclude `node_modules/`, `target/`, `dist/`, `.next/`, large CSVs, and generated artifacts so semantic search returns real source code.
- **Context Compaction**: Compact or start a fresh chat session after each completed story; stale conversation history degrades tool-call accuracy and instruction adherence.

```yaml
# Pattern from .bmad-core/core-config.yaml: keep dev context lean and predictable
prd:
  prdSharded: true
  prdShardedLocation: docs/prd
architecture:
  architectureSharded: true
  architectureShardedLocation: docs/architecture
devLoadAlwaysFiles:
  - docs/architecture/coding-standards.md
  - docs/architecture/tech-stack.md
  - docs/architecture/source-tree.md
devStoryLocation: docs/stories
```

## Best Practices & Common Pitfalls

- **Best Practice**: Shard large PRDs and architecture docs before coding so implementation agents read only the relevant epic and architectural slice.
- **Best Practice**: Commit cleanly between stories (`git commit` after QA/regression pass) so agent mistakes can be reverted with `git diff` / `git reset`.
- **Pitfall — Context Rot**: Running 10+ stories in a single long chat window causes models to forget `coding-standards.md` constraints and hallucinate file paths.
- **Pitfall — Unreviewed Spec Drift**: Letting the coding agent silently invent new libraries or schema changes without updating `architecture.md` breaks subsequent stories.

## Cross-References

- [AI Testing, Evals & Governance](./ai-testing-evals-governance.md)
- [SDLC Methodologies & Delivery](../08-sdlc/methodologies-and-delivery.md)
- [Agentic Automation & Testing](../10-automation/testing-and-agentic-automation.md)
