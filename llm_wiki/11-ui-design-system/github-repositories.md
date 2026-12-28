# Notable Open-Source Design System GitHub Repositories

[<- Back to Design Systems](./README.md) | [Master Index](../README.md)

Curated map of widely adopted open-source design system repositories, headless primitives, token pipelines, testing workshops, and AI-era references, with **live lifecycle status verified Dec 2026** across all 66 GitHub URLs (checked via repo pages, commit/release feeds, and full READMEs — plus nested monorepo READMEs for `reka-ui`/`vuetify` and GitHub API issue checks on lower-activity repos; archived, deprecated, maintenance-mode, security-only, and licensing-shifted repos are explicitly marked).

## 1. Copy-In Registries & Unstyled Headless Primitives

| Repository | Stack | Core Pattern | What to Study |
|---|---|---|---|
| [`shadcn-ui/ui`](https://github.com/shadcn-ui/ui) | React + **Base UI default** (since July 2026) / Radix / React Aria + Tailwind | Copy-in source registry + AI Elements | Composable CVA APIs, multi-primitive registry, agent-readable `.md` patterns ([changelog](https://ui.shadcn.com/docs/changelog)) |
| [`mui/base-ui`](https://github.com/mui/base-ui) | React | Unstyled accessible primitives (MUI team) | Default `shadcn/ui` primitive layer as of July 2026; built for custom systems |
| [`radix-ui/primitives`](https://github.com/radix-ui/primitives) | React | Unstyled accessible primitives | `asChild` Slot polymorphism, `data-state` attributes, focus/dismiss handling |
| [`radix-ui/themes`](https://github.com/radix-ui/themes) & [`radix-ui/colors`](https://github.com/radix-ui/colors) | React / CSS | Pre-styled layer & perceptual color ramps | Balanced defaults and 12-step accessible light/dark color scales |
| [`adobe/react-spectrum`](https://github.com/adobe/react-spectrum) | React | Spectrum + React Aria + React Stately | Strict WAI-ARIA compliance, i18n, date pickers, comboboxes, state/view split |
| [`ariakit/ariakit`](https://github.com/ariakit/ariakit) | React | Low-level accessible toolkit | Flexible composition, state stores, and strict WAI-ARIA primitives |
| [`tailwindlabs/headlessui`](https://github.com/tailwindlabs/headlessui) | React & Vue | Concise unstyled primitives | Minimalist Dialog, Menu, Combobox, and Listbox APIs paired with Tailwind |
| [`chakra-ui/ark`](https://github.com/chakra-ui/ark) | React, Vue, Solid, Svelte | Headless components on Zag.js state machines | Framework-agnostic finite-state-machine interaction logic |
| [`unovue/reka-ui`](https://github.com/unovue/reka-ui) | Vue 3 | Unstyled accessible primitives (ex-Radix Vue) | Vue 3 Composition API equivalent of Radix Primitives |
| [`unovue/shadcn-vue`](https://github.com/unovue/shadcn-vue) | Vue 3 + Reka UI + Tailwind | Copy-in Vue component registry | Vue port of `shadcn/ui` ownership model |
| [`huntabyte/bits-ui`](https://github.com/huntabyte/bits-ui) & [`huntabyte/shadcn-svelte`](https://github.com/huntabyte/shadcn-svelte) | Svelte 5 | Unstyled Svelte primitives + copy-in registry | Svelte runes adaptation of headless + copy-in architecture |
| [`hunvreus/basecoat`](https://github.com/hunvreus/basecoat) / [franken/UI](https://franken-ui.dev/) | HTML + Tailwind (no React) | Framework-agnostic `shadcn/ui` aesthetics | Using `shadcn/ui` design tokens in Rails, Django, Laravel, or static HTML |

## 2. Enterprise & Public-Sector Reference Systems

| Repository / System | Organization | Stack & Status | Standout Strength |
|---|---|---|---|
| [`carbon-design-system/carbon`](https://github.com/carbon-design-system/carbon) | IBM | React, Web Components, Angular, Vue | Multi-framework parity, strict WCAG AA, enterprise data density |
| [`primer/react`](https://github.com/primer/react), [`primer/css`](https://github.com/primer/css) & [`primer/primitives`](https://github.com/primer/primitives) | GitHub | React + CSS Modules + Token package | Developer-dense UI, precise tokens, real-world SSR CSS-in-JS exit lessons |
| [Polaris Web Components](https://shopify.dev/docs/api/app-home/latest/web-components) (`Shopify/polaris-react-archive` — **archived**) | Shopify | Web Components (active); React repo deprecated Oct 2025 | Benchmark merchant UX docs; shifted from React to framework-agnostic WC ([archive](https://github.com/Shopify/polaris-react-archive)) |
| [`microsoft/fluentui`](https://github.com/microsoft/fluentui) | Microsoft | React & Web Components | Cross-platform Microsoft 365 scale, theming, enterprise accessibility |
| [`uber/baseweb`](https://github.com/uber/baseweb) | Uber | React (Styletron) — **limited maintenance** ([status](https://baseweb.design/blog/open-source-engagement/)) | Overrides API for deep customization, dense data apps, a11y rigor; mirrors internal monorepo with no active PR/issue triage (last GH release `v13.0.0`, Jun 2023) |
| [`Workday/canvas-kit`](https://github.com/Workday/canvas-kit) | Workday | React | Enterprise accessibility standards, compound API evolution, docs |
| [`pinterest/gestalt`](https://github.com/pinterest/gestalt) | Pinterest | React — **deprecated / EOL** (Nov 2025, `v177.0.13`) | Archived reference only (no issues/PRs accepted despite GitHub `archived: false`); study historical design-language enforcement |
| [`twilio-labs/paste`](https://github.com/twilio-labs/paste) | Twilio | React | Token-driven enterprise comms UI and rigorous API documentation |
| [`elastic/eui`](https://github.com/elastic/eui) | Elastic | React | Data-dense observability/search tables, filters, and dashboard layouts |
| [`patternfly/patternfly-react`](https://github.com/patternfly/patternfly-react) | Red Hat | React | Open-source enterprise console & Kubernetes/cloud admin patterns |
| [Lightning Design System](https://www.lightningdesignsystem.com/2e1ef8501) (`salesforce-ux/design-system` — **archived**) | Salesforce | SLDS 2 docs (active); legacy GitHub repo read-only | Tokenized enterprise SaaS CSS architecture ([archive](https://github.com/salesforce-ux/design-system)) |
| [Atlassian Design System](https://atlassian.design/) | Atlassian | React (`@atlaskit` docs & ecosystem) | End-to-end design language across Jira, Confluence, and Trello |
| [`alphagov/govuk-frontend`](https://github.com/alphagov/govuk-frontend) | UK Government | HTML/Nunjucks/SCSS/JS | Gold standard for plain, resilient, accessible public-service forms |
| [`uswds/uswds`](https://github.com/uswds/uswds) | U.S. Federal Gov | HTML/SCSS/JS | Accessible mobile-first government tokens, grid, and compliance |

## 3. Opinionated React & Vue Component Libraries

| Repository | Ecosystem | Ideal Use Case | Repo Connection |
|---|---|---|---|
| [`mui/material-ui`](https://github.com/mui/material-ui) | React | Enterprise apps, rich data widgets, Material theming | Alternative to custom headless stack |
| [`chakra-ui/chakra-ui`](https://github.com/chakra-ui/chakra-ui) | React / Next.js | Fast accessible React apps with ergonomic style props | — |
| [`mantinedev/mantine`](https://github.com/mantinedev/mantine) | React | Full-featured dashboards (components + hooks + forms) | — |
| [`ant-design/ant-design`](https://github.com/ant-design/ant-design) | React | Data-heavy back-office/admin portals & complex tables | — |
| [`primefaces/primevue`](https://github.com/primefaces/primevue) | Vue 3 | Enterprise Vue apps (**security fixes only**, issues read-only; `<= v4` stays MIT forever, while **PrimeVue 5+** moves to [PrimeUI](https://primeui.dev/nextchapter)'s non-OSS Community/Commercial license — free only under eligibility caps) | Used in all 5 [`../../vuejs/`](../../labs/frameworks/vue/) apps (v3 & v4) |
| [`nuxt/ui`](https://github.com/nuxt/ui) | Vue / Nuxt | Typed accessible UI on Reka UI + Tailwind Variants | Natural upgrade path for Tailwind + Vue |
| [`vuetifyjs/vuetify`](https://github.com/vuetifyjs/vuetify) | Vue | Material Design apps with complete layout scaffolding | — |
| [`element-plus/element-plus`](https://github.com/element-plus/element-plus) | Vue 3 | Desktop admin dashboards and CRUD-heavy back offices | — |
| [`tusen-ai/naive-ui`](https://github.com/tusen-ai/naive-ui) | Vue 3 | TypeScript-first customizable Vue 3 admin components | — |
| [`quasarframework/quasar`](https://github.com/quasarframework/quasar) | Vue 3 | Cross-platform SPA/SSR/PWA/mobile/desktop from one codebase | — |

## 4. Framework-Agnostic Web Components

| Repository | Foundation & Status | Best For |
|---|---|---|
| [`shoelace-style/webawesome`](https://github.com/shoelace-style/webawesome) | Lit (active successor to archived [`shoelace`](https://github.com/shoelace-style/shoelace)) | Drop-in custom elements usable in React, Vue, Angular, or plain HTML |
| [`adobe/spectrum-web-components`](https://github.com/adobe/spectrum-web-components) | Lit / Adobe Spectrum | Production-grade enterprise Web Components implementing Spectrum |
| [`ing-bank/lion`](https://github.com/ing-bank/lion) | Web Components | Unopinionated white-label accessible foundation for banks & multi-brand orgs |
| [`material-components/material-web`](https://github.com/material-components/material-web) | Lit / Material 3 (**maintenance mode** — see [Discussion #5642](https://github.com/material-components/material-web/discussions/5642)) | Studying Material 3 token-to-WC mapping (avoid betting new apps without fork plan) |

## 5. Styling Engines, Token Pipelines, Docs, A11y & Release Tooling

| Category | Repository | Role in a Design System |
|---|---|---|
| **Utility CSS** | [`tailwindlabs/tailwindcss`](https://github.com/tailwindlabs/tailwindcss) | Token-driven utility styling cornerstone |
| **Class Helpers** | [`joe-bell/cva`](https://github.com/joe-bell/cva) & [`dcastil/tailwind-merge`](https://github.com/dcastil/tailwind-merge) | Typed variant APIs and conflict-free Tailwind class merging |
| **Tailwind Themes** | [`saadeghi/daisyui`](https://github.com/saadeghi/daisyui) | Semantic component classes (`btn`, `card`) & multi-theme presets on Tailwind |
| **Zero-Runtime TS CSS** | [`vanilla-extract-css/vanilla-extract`](https://github.com/vanilla-extract-css/vanilla-extract) | Type-safe static CSS generated at build time (zero runtime JS cost) |
| **Build-Time CSS-in-JS** | [`chakra-ui/panda`](https://github.com/chakra-ui/panda) | Type-safe tokens, recipes, cascade layers (`@layer`), static CSS extraction |
| **Token Build Engine** | [`style-dictionary/style-dictionary`](https://github.com/style-dictionary/style-dictionary) | `v5.8+` (`v5.3+` DTCG `2025.10` colors, `v5.4+` dimensions) -> CSS, JS, iOS, Android |
| **Figma Token Bridge** | [`tokens-studio/figma-plugin`](https://github.com/tokens-studio/figma-plugin) | Git-backed token authoring & sync between Figma and DTCG JSON repos |
| **DTCG Toolchain** | [`terrazzoapp/terrazzo`](https://github.com/terrazzoapp/terrazzo) | DTCG-native token validation & multi-platform compiler (formerly Cobalt UI) |
| **Open Design Tool** | [`penpot/penpot`](https://github.com/penpot/penpot) | Open-source SVG/CSS/design-tokens alternative to Figma |
| **Figma-to-Code Mapping** | [`figma/code-connect`](https://github.com/figma/code-connect) | Links live component code inside Figma Dev Mode (**template files only**; legacy framework parsers unmaintained since Aug 2026 — [migration guide](https://developers.figma.com/docs/code-connect/templates-migration-guide/)) |
| **Component Workshops** | [`storybookjs/storybook`](https://github.com/storybookjs/storybook), [`tajo/ladle`](https://github.com/tajo/ladle), [`histoire-dev/histoire`](https://github.com/histoire-dev/histoire) | Isolated dev/docs (Storybook universal; Ladle fast React; Histoire Vue/Svelte) |
| **Accessibility Engine** | [`dequelabs/axe-core`](https://github.com/dequelabs/axe-core) | Automated WCAG rule engine used inside Storybook, Playwright, and CI |
| **System Typography** | [`vercel/geist-font`](https://github.com/vercel/geist-font) | Open-source sans/mono font family engineered for developer UIs |
| **Monorepo Releases** | [`changesets/changesets`](https://github.com/changesets/changesets) | Semantic versioning, changelogs, and coordinated package bumps |

## 6. Curated Directories & AI-Era Design Repositories

- **[`alexpate/awesome-design-systems`](https://github.com/alexpate/awesome-design-systems)** — Long-running community catalog of public design systems, pattern libraries, and style guides worldwide.
- **[`Design-System-Cookbooks/design-systems`](https://github.com/Design-System-Cookbooks/design-systems)** — Open-source database/guidebook for comparing public design systems across teams and tooling.
- **[`VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md)** — Standardized `DESIGN.md` specifications capturing visual systems (layout, typography, tokens) so AI coding agents produce consistent UI.
- **[`marvkr/better-design`](https://github.com/marvkr/better-design)** — Open-source MCP server + `shadcn/ui` registry exposing curated design systems to Cursor/Claude Code.
- **[`dannote/figma-use`](https://github.com/dannote/figma-use)** — CLI letting AI coding agents control and inspect Figma files directly *(note: Figma 126+ blocks remote debugging; run via `figma-use daemon start --pipe`)*.

## Quick Selection Guide

- **Learning accessible keyboard/ARIA internals**: Read `adobe/react-spectrum` (React Aria), `mui/base-ui`, `ariakit/ariakit`, and `radix-ui/primitives`.
- **Scaling multi-brand tokens to web + mobile**: Combine `tokens-studio/figma-plugin` + `style-dictionary/style-dictionary` (`v5.8+`) or `terrazzoapp/terrazzo`.
- **Studying real SSR performance & CSS governance**: Inspect `primer/react`, `primer/primitives`, and `chakra-ui/panda` or `vanilla-extract-css/vanilla-extract`.
- **Shipping a React SaaS quickly**: Start with `shadcn-ui/ui` (`Base UI` default; `-b radix` to match [`../../ai_editor/nextjs15-starter/`](../../references/nextjs15-starter/)) and lock down custom changes early.
- **Shipping a Vue 3 enterprise app**: Compare `primefaces/primevue` (already in [`../../vuejs/`](../../labs/frameworks/vue/); `<= v4` stays MIT security-only on GitHub, **PrimeVue 5+** uses [PrimeUI](https://primeui.dev/nextchapter) Community/Commercial licensing) against `nuxt/ui` or `unovue/shadcn-vue`.
- **Cross-framework custom elements**: Prefer `shoelace-style/webawesome` or `adobe/spectrum-web-components` over archived Shoelace or maintenance-mode Material Web.
