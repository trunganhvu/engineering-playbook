# AI-Driven Development Lifecycle (AIDLC)

> Structured workflows, role-based spec-driven engineering (BMAD-Method), context and prompt engineering, LLM evaluation harnesses, guardrails, and AI-native CI/CD governance.

[Back to Master Index](../README.md)

## Topic Guides

| Topic | Summary | File |
|---|---|---|
| Spec-Driven AI Coding & BMAD | BMAD-Method multi-agent roles, greenfield vs brownfield workflows, document sharding, `.cursorignore` / `.mdc` rules, and context engineering | [spec-driven-and-bmad.md](./spec-driven-and-bmad.md) |
| AI Testing, Evals & Governance | AI-assisted code review & test synthesis, LLM eval harnesses & golden datasets, prompt-injection guardrails, and AI CI/CD & cost governance | [ai-testing-evals-governance.md](./ai-testing-evals-governance.md) |

## Spec-Driven AI Engineering Loop

1. **Align Specs First**: Capture product brief, PRD, and architecture before prompting code generation; shard large documents for lean agent context.
2. **Curate Agent Context**: Pin core standards (`core-config.yaml`, `.cursor/rules/*.mdc`) and exclude build/vendor noise via `.cursorignore`.
3. **Implement & Verify Incrementally**: Execute one story at a time with automated tests, lint checks, and clean Git commits between stories.
4. **Evaluate & Govern**: Gate probabilistic AI features with golden eval datasets, schema checks, prompt-injection defenses, and token budgets.

## Repository Cross-References

- **BMAD-Method Reference Project**: [bmad method/portal-project/](../../labs/ai-engineering/bmad-method/portal-project/) contains `.bmad-core/` ([user-guide.md](../../labs/ai-engineering/bmad-method/portal-project/.bmad-core/user-guide.md), [working-in-the-brownfield.md](../../labs/ai-engineering/bmad-method/portal-project/.bmad-core/working-in-the-brownfield.md), [core-config.yaml](../../labs/ai-engineering/bmad-method/portal-project/.bmad-core/core-config.yaml)), specialized agent definitions, and [Cursor .mdc rules](../../labs/ai-engineering/bmad-method/portal-project/.cursor/rules/).
- **AI Editor Starter Templates**: [ai_editor/nextjs15-starter/](../../references/nextjs15-starter/) includes [.cursorignore](../../references/nextjs15-starter/.cursorignore), strict TypeScript API wrappers, and Zod validation scaffolds suited for AI-assisted coding.
- **JVM AI Integration**: [SpringBootOpenAI](../../references/SpringBootOpenAI/) demonstrates Spring AI chat and multimodal integration.

## Related Wiki Domains

- [Machine Learning & Neural Networks — Transformers & MLOps](../06-ml-and-neural-networks/deep-learning-transformers-mlops.md)
- [SDLC — Methodologies & Delivery](../08-sdlc/methodologies-and-delivery.md)
- [Automation — Testing & Agentic Automation](../10-automation/testing-and-agentic-automation.md)
- [DevSecOps — Pipeline & AppSec](../05-devsecops/pipeline-and-appsec.md)
