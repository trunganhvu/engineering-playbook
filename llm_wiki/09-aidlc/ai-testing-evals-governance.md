# AI Testing, Evals & Governance

> Production patterns for AI-assisted code review and test generation, LLM evaluation harnesses, prompt-injection and output guardrails, AI-native CI/CD gates, and model/cost governance.

[Domain Index](./README.md) | [Master Index](../README.md)

## AI-Assisted Code Review & Test Synthesis

- **Test Synthesis**: Generate boundary, equivalence, and negative unit tests from specs and function signatures; require humans or deterministic assertions to verify that tests fail when business logic breaks (never accept tautological mocks).
- **AI Code Review**: Run automated PR reviewers for N+1 queries, missing auth checks, error-swallowing, and spec compliance *before* human review; keep final merge authority with human maintainers + deterministic CI gates.
- **Three Self-Questions When Reviewing AI-Generated Code**: (1) *Does it preserve invariants under concurrency and nulls?* (watch check-then-act lazy caches, missing locks, `Optional.get()`, SQL `NOT IN`/`LEFT JOIN`/`GROUP BY` fanout traps), (2) *Where are the silent boundary bugs?* (`BigDecimal.equals` vs `compareTo`, `Integer` cache `==`, `Math.abs(MIN_VALUE)`, raw `startsWith` path traversal, off-by-one pagination), (3) *Can I verify it with a real failing-then-passing test?*
- **AI-Agent-Friendly Codebases & Backend LLM Ops**: Maintain strict types, fast local tests, explicit module boundaries, and concise `AGENTS.md`/`DESIGN.md` anchors so agents navigate cleanly. For backend LLM integrations, trace every call (**OpenTelemetry/cost/p95 latency**), enforce **function calling** strictly as *model proposes -> backend validates & executes tool* (never let the model hold raw DB/shell creds), and evaluate toolkits (e.g., AWS Agent Toolkit + Claude Code) under least-privilege IAM.
- **Anti-Pattern Warning**: Never let an AI agent modify existing acceptance tests or weaken assertions to make failing code pass.

## LLM Evaluation (Eval) Harnesses

Evaluating probabilistic AI features requires structured offline and online harnesses rather than manual spot-checking.

| Eval Layer | What It Measures | Method / Metric | Run Cadence |
|---|---|---|---|
| **Deterministic Code Checks** | JSON schema validity, regex, tool-call syntax, latency, token budget | Pydantic/Zod validation, exact-match, AST parse | Every PR / commit |
| **Retrieval Evals (RAG)** | Context relevance and chunk recall before generation | Recall@K, MRR, NDCG, Context Precision | On chunking / embedding / index changes |
| **Generation & Groundedness** | Faithfulness to retrieved context, answer correctness, safety | Golden set + LLM-as-judge (calibrated against human labels) | Nightly + release candidate |
| **Online Production Signals** | Real user satisfaction and regression drift | Thumbs up/down, escalation rate, guardrail trip rate | Continuous |

```python
# Minimal CI-friendly deterministic + judge eval skeleton
from pydantic import BaseModel, ValidationError

class TicketTriage(BaseModel):
    severity: str
    component: str
    requires_escalation: bool

def evaluate_case(raw_output: str, expected_severity: str) -> dict:
    try:
        parsed = TicketTriage.model_validate_json(raw_output)
    except ValidationError as exc:
        return {"schema_ok": False, "severity_ok": False, "error": str(exc)}
    return {
        "schema_ok": True,
        "severity_ok": parsed.severity == expected_severity,
    }
```

## Guardrails, Safety & Prompt-Injection Defense

| Threat | Attack Vector | Defense-in-Depth Control |
|---|---|---|
| **Direct & Indirect Prompt Injection** | Untrusted web/PDF/DB text overrides system instructions | Separate system/data channels, treat retrieved text as untrusted data, strip/escape control markers |
| **Excessive Agency (Tool Abuse)** | Injected prompt triggers destructive SQL/API/shell tool calls | Least-privilege tool scopes, read-only defaults, explicit human confirmation for state mutations |
| **Sensitive Data & PII Leakage** | Secrets or customer PII sent to third-party LLM APIs or leaked in output | Pre-request PII redaction, `.cursorignore` / secret scanning, log masking |
| **Hallucinated / Uncited Claims** | Confident fabrication in RAG or decision-support workflows | Enforce structured citations to retrieved IDs; abstain when retrieval score < threshold |

## AI-Native CI/CD & Cost Governance

1. **Prompt & Config Versioning**: Treat system prompts, model IDs, temperature, and tool schemas as versioned code in Git — never edit production prompts ad hoc in a dashboard without PR review.
2. **Tiered Model Routing**: Route classification and extraction to fast/low-cost models; reserve frontier reasoning models for complex synthesis or fallback.
3. **Budget & Rate Guardrails**: Enforce per-request `max_tokens`, iteration caps on agent loops, semantic/prompt caching, and hard daily spend alerts.
4. **Compliance & IP Provenance**: Maintain an inventory of approved model providers, data-retention/zero-data-retention (ZDR) agreements, and license checks on AI-generated dependencies.

## Best Practices & Common Pitfalls

- **Best Practice**: Build a 50–200 case **golden eval dataset** from real production edge cases and failure modes before tuning prompts or swapping models.
- **Best Practice**: Enforce structured outputs (JSON Schema / Zod / Pydantic) at the API boundary so downstream code never parses fragile free-form text.
- **Pitfall — Uncalibrated LLM-as-Judge**: Using the same biased model family without human calibration or pairwise position-swapping produces misleading eval scores.
- **Pitfall — Endless Agent Retry Loops**: Unbounded tool-calling loops without max-step budgets burn token quotas and stall CI/production workers.
- **Pitfall — Logging Raw Prompts in Plaintext**: Writing full user prompts and retrieved documents into unmasked logs creates PII/secret exposure risks.

## Cross-References

- [Spec-Driven AI Coding & BMAD](./spec-driven-and-bmad.md)
- [Deep Learning, Transformers & MLOps](../06-ml-and-neural-networks/deep-learning-transformers-mlops.md)
- [Pipeline & Application Security](../05-devsecops/pipeline-and-appsec.md)
- [Testing & Agentic Automation](../10-automation/testing-and-agentic-automation.md)
