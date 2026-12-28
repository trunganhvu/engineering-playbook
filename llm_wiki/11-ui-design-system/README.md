# 11 — UI Design Systems

[<- Back to Master Index](../README.md)

A synthesized engineering and product-design knowledge base for **UI Design Systems**, compiled from major open-source GitHub repositories, industry courses/books/standards, and linked real-world community discussions, postmortems, and debates (Hacker News, Dev.to, Reddit summaries, official changelogs, and engineering blogs).

> **Disambiguation — UI Design System vs Backend System Design**: This folder covers **frontend/UI Design Systems** (tokens, accessible components, Figma-to-code sync, theming, docs, governance). For **distributed/backend System Design** (load balancers, caching, sharding, CAP theorem), see [12 — System Design](../12-system-design/README.md) and [08 — SDLC: Architecture, Testing & Code Review](../08-sdlc/architecture-testing-and-review.md).

## Architecture Overview

```text
  [Design Tools: Figma / Tokens Studio / Penpot]
                  |  (Git-backed W3C DTCG 2025.10 JSON — PR reviewed)
                  v
  [Token Pipeline: Style Dictionary v5 / Terrazzo + CI Alias & Diff Checks]
                  |
        +---------+---------+-------------------+
        v                   v                   v
  [CSS Custom Props]   [iOS / Android]   [Tailwind / TS Themes]
   (@layer, light-dark)
                  |
                  v
  [Accessible Primitives: Base UI / Radix / React Aria / Ariakit / Reka UI / Ark / Web Components]
                  |
                  v
  [Styled System Components + Docs/Visual QA: Storybook, Playwright / Chromatic, axe-core]
                  |
                  v
  [Release & Adoption: Changesets / Copy-in Registry + Codemods + AI Context (DESIGN.md / MCP)]
```

## Navigation

| Guide | Focus | Key Takeaways |
|---|---|---|
| [GitHub Repositories](./github-repositories.md) | Open-source catalog & lifecycle status | Copy-in vs headless vs enterprise vs Vue/Svelte vs Web Components (flagging archived/maintenance repos) + tooling & AI repos |
| [Courses, Books & Roadmap](./courses-books-and-roadmap.md) | Curated learning path | Linked free & paid courses, 5 canonical books, pioneers, W3C DTCG `2025.10` / WCAG 2.2 / APCA specs, FE vs Designer tracks |
| [Tokens, Architecture & Tooling](./tokens-architecture-and-tooling.md) | Implementation cheat-sheets | Valid DTCG `2025.10` object JSON, CSS `@layer` & RTL logical props, `cn()`/CVA, SSR FOUC (`.dark` + `data-theme`), CI & CLI |
| [Community Hard Problems & Solutions](./community-hard-problems-and-solutions.md) | Real-world trench warfare | 12 hard problems with linked HN, Dev.to, GitHub Blog, Sanity, Shopify, Martin Fowler & Brad Frost references |

## Strategy Decision Matrix

| Approach | Example Stack | Best Fit | Primary Tradeoff |
|---|---|---|---|
| **Adopt Opinionated Library** | MUI, Ant Design, PrimeVue, Vuetify, Element Plus | Internal tools, B2B dashboards, fast MVP delivery | Faster shipping, harder to break away from vendor aesthetic |
| **Copy-In Owned Components** | `shadcn/ui` (Base UI default, Radix/React Aria options), `shadcn-vue`, `shadcn-svelte` | SaaS products, small-to-mid teams wanting full code control | High customization, manual upstream security/a11y diffing |
| **Build on Headless Primitives** | Base UI, Radix Primitives, React Aria, Ariakit, Headless UI, Ark UI, Reka UI, Bits UI | Custom brand identity with strict WCAG accessibility needs | Zero visual defaults; requires dedicated styling & docs effort |
| **Multi-Platform / Web Components** | Style Dictionary v5 / Terrazzo + Lit / Web Awesome (ex-Shoelace) / Lion / Polaris WC | Polyglot stacks (React + Vue + legacy + POS/checkout) | Framework-agnostic reuse, extra SSR/form-association friction |

## Grounding in This Repository (`f:\DEV\engineering-playbook`)

Two UI stacks already in this workspace illustrate modern design-system building blocks — and real-world config drift:

- **React / Next.js 15 copy-in stack** — [`../../ai_editor/nextjs15-starter/package.json`](../../references/nextjs15-starter/package.json): pairs `@radix-ui/react-avatar`, `@radix-ui/react-label`, and `@radix-ui/react-slot` with Tailwind CSS `3.4.1`, `class-variance-authority` (CVA), `clsx`, `tailwind-merge`, `lucide-react`, `next-themes`, `sonner`, and `motion`.
  - *Observed drift worth noting*: [`components.json`](../../references/nextjs15-starter/components.json) points to `app/globals.css` with `cssVariables: true`, while the actual stylesheet is [`styles/globals.css`](../../references/nextjs15-starter/styles/globals.css) and [`tailwind.config.ts`](../../references/nextjs15-starter/tailwind.config.ts) hardcodes hex colors (`#0d6efd`, `#f8f9fa`) with `darkMode: ["class"]`. Also, [`components/ui/card.tsx`](../../references/nextjs15-starter/components/ui/card.tsx) renders `CardTitle` as a `<div>` rather than a semantic heading.
- **Vue 3 component-library stack** — 5 projects under [`../../vuejs/`](../../labs/frameworks/vue/) split across PrimeVue majors: PrimeVue v3 (`vue-project`, `vue3-project`) and PrimeVue v4 (`my-new-project`, `vue-msw`, [`vue3-axios-msw/package.json`](../../labs/frameworks/vue/vue3-axios-msw/package.json) using `@primevue/themes`, `@primeuix/themes`, `primeflex`, `primeicons`, and Tailwind CSS `3.4.18`). *(Note: `primefaces/primevue` on GitHub is now security-fixes-only; `<= v4` stays MIT forever, while **PrimeVue 5+** moves to [PrimeUI](https://primeui.dev/nextchapter)'s non-OSS license — free Community tier under eligibility caps, paid Commercial Suite otherwise.)*

## Related Wiki Sections

- [02 — Frameworks: Frontend Frameworks](../02-frameworks/frontend-frameworks.md) — React 19, Next.js 15, Vue 3, Angular, Svelte rendering & state patterns.
- [09 — AIDLC: Spec-Driven & BMAD](../09-aidlc/spec-driven-and-bmad.md) — Rules/context patterns that complement `DESIGN.md` and MCP tooling.
- [10 — Automation: Testing & Agentic Automation](../10-automation/testing-and-agentic-automation.md) — Playwright, MSW, and CI quality gates.
