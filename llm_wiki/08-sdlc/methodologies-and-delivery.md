# SDLC Methodologies, Estimation & Delivery

> Concise guide to software lifecycle models, Scrum vs Kanban, PMI-ACP agile delivery principles, WBS/story-point estimation, release strategies, and incident postmortems.

[Domain Index](./README.md) | [Master Index](../README.md)

## Lifecycle Models Comparison

| Model | Cadence & Scope | Change Handling | Best Fit | Risks |
|---|---|---|---|---|
| **Waterfall** | Sequential phases (Req -> Design -> Build -> Test -> Deploy) | Formal change control board | Fixed regulatory/hardware specs | Late integration surprises |
| **V-Model** | Pairs each spec phase with a test phase (Req <-> UAT, DD <-> UT) | Rigid upfront contracts | Safety-critical, outsource fixed-scope | Slow feedback on UX/value |
| **Scrum** | Fixed-length Sprints (1–4 weeks), defined roles & ceremonies | Backlog reprioritized between sprints | Product teams needing cadence & predictability | Ceremony overhead if poorly facilitated |
| **Kanban** | Continuous flow with explicit WIP limits | Pull new work when capacity opens | Ops/support, DevOps, continuous delivery | Scope creep without clear triage policies |
| **Iterative / Spiral** | Risk-driven increments with prototyping | Early validation of high-risk assumptions | R&D, ambiguous architectures | Endless prototyping without milestone gates |

## Agile, Scrum & PMI-ACP Essentials

Drawn from the Agile and PMI-ACP resources in [pmi/acp/PMIACP/](../../local/pmi-acp-materials/):

- **Scrum Artifacts & Events**: Product Backlog -> Sprint Planning -> Sprint Backlog -> Daily Scrum -> Sprint Review (demo increment) -> Sprint Retrospective (process improvement).
- **Kanban Core Practices**: Visualize workflow, limit Work-In-Progress (WIP), manage flow (cycle time, throughput, Little's Law: $L = \lambda W$), make policies explicit, improve collaboratively.
- **PMI-ACP Value & Stakeholder Pillars**:
  - Prioritize by **Value vs Risk** (deliver highest business value and retire architectural risk early).
  - Track progress via **working software**, velocity trends, and burn-down/burn-up charts rather than % task completion.
  - Keep batch sizes small using vertical user stories (`INVEST`: Independent, Negotiable, Valuable, Estimable, Small, Testable).

## Estimation, WBS & Business Context

- **Work Breakdown Structure (WBS)**: Decompose deliverables hierarchically into verifiable work packages ([WBS.xlsm](../../labs/management/project-management/WBS.xlsm)) so no integration, testing, or deployment effort is hidden.
- **Agile Estimation**:
  - *Story Points (Fibonacci: 1, 2, 3, 5, 8, 13)* measure relative complexity, effort, and uncertainty — not hours.
  - *Planning Poker* surfaces hidden assumptions between frontend, backend, and QA before committing to a sprint.
- **Organizational & Financial Alignment**: Engineering tradeoffs connect to organizational planning (SMART goals, MBO, SWOT) and corporate finance (NPV/DCF, ROI, operating vs capital cost) summarized in [mba/](../../labs/management/mba/) and [TCDN/README.md](../../labs/management/mba/TCDN/README.md).

## Release & Deployment Strategies

| Strategy | Mechanism | Rollback Speed | Cost / Complexity |
|---|---|---|---|
| **Rolling Update** | Replace instances incrementally behind load balancer | Moderate (re-deploy previous version) | Low; must tolerate v1+v2 schemas concurrently |
| **Blue-Green** | Maintain identical Blue (live) & Green (new) stacks; flip router | Instant (switch router back to Blue) | 2x infra during cutover; DB migrations must be backward-compatible |
| **Canary** | Route 1% -> 5% -> 25% -> 100% traffic based on SLO error/latency gates | Instant (shift weight to 0%) | Requires traffic shaping + automated metric gates |
| **Feature Flags** | Decouple code deployment from feature release via runtime toggles | Instant without redeploy | Technical debt if stale flags are not retired |

## Incident Management & Blameless Postmortems

1. **Detect & Triage**: Automated SLO burn-rate alerts trigger an Incident Commander (IC), Comms Lead, and Subject Matter Experts.
2. **Mitigate First**: Restore service (rollback, feature flag off, traffic drain, failover) before root-cause forensics.
3. **Blameless Postmortem**: Document timeline, customer impact, contributing factors (5 Whys), what went well, and tracked corrective action items with owners and due dates.
4. **Hands-On Incident Drill Loop**: Read metrics (RPS, p95/p99, DB pool/CPU) -> correlate structured logs/`trace_id` -> isolate root cause (e.g., cache down, lock wait, bad deploy) -> mitigate -> patch & verify with regression test -> close postmortem.

```yaml
# Example Production Readiness & Release Checklist
release_gate:
  ci_checks: [unit_tests, integration_tests, lint, sast_scan, sbom_generated]
  database:
    expand_contract_migration: true   # Additive changes first; drop old columns next release
    rollback_verified: true
  observability:
    slo_alerts_configured: [error_rate_5xx, p99_latency_ms]
    runbook_linked: true
```

## Best Practices & Common Pitfalls

- **Best Practice**: Use **Expand-and-Contract** database migrations so zero-downtime blue-green or rolling deploys never break older running pods.
- **Best Practice**: Separate *deployment* (putting code in prod) from *release* (exposing features to users via flags).
- **Pitfall — Story Points as Velocity Quotas**: Comparing story points across teams or tying them to individual performance destroys honest estimation and inflates points.
- **Pitfall — Big-Bang Releases**: Batching months of changes into one release multiplies blast radius and makes root-cause isolation nearly impossible.
- **Pitfall — Blameful Postmortems**: Punishing engineers for human errors hides systemic gaps (missing guardrails, staging parity, or runbooks).

## Cross-References

- [Architecture, Testing & Code Review](./architecture-testing-and-review.md)
- [Git & CI/CD Pipelines](../04-devops/linux-git-cicd.md)
- [Spec-Driven AI Coding & BMAD](../09-aidlc/spec-driven-and-bmad.md)
