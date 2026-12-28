# Frontend Frameworks

> [Wiki Home](../README.md) / [Frameworks](./README.md) / **Frontend Frameworks**

Modern frontend engineering balances rendering strategy (CSR, SSR, SSG, RSC), reactive state management, type-safe API integration, and bundle size. This repository contains practical templates across [vuejs/](../../labs/frameworks/vue/), [ai_editor/nextjs15-starter/](../../references/nextjs15-starter/), [ai_editor/vue2-base-project/](../../labs/ai-engineering/ai-editors/vue2-base-project/), [docker/react/](../../labs/devops/docker/react/), [docker/vue/](../../labs/devops/docker/vue/), and [docker/angular/](../../labs/devops/docker/angular/).

## Framework Comparison Matrix

| Framework | Reactivity Model | Rendering Modes | State & Ecosystem | Repo Examples |
|---|---|---|---|---|
| **React 19** | Virtual DOM + hooks (`useState`, `useEffect`, Compiler) | CSR (Vite), SSR/RSC via Next.js | Redux Toolkit, Zustand, TanStack Query | [docker/react/](../../labs/devops/docker/react/) |
| **Next.js 15** | React Server Components + Client boundaries | SSR, SSG, ISR, Streaming | App Router, Server Actions, `jose`, Tailwind | [ai_editor/nextjs15-starter/](../../references/nextjs15-starter/) |
| **Vue 3** | Fine-grained ES Proxy (`ref`, `reactive`, `computed`) | CSR (Vite), SSR (Nuxt 3) | Pinia, Vue Router, Composables, PrimeVue | [vuejs/vue3-project/](../../labs/frameworks/vue/vue3-project/), [vuejs/vue3-axios-msw/](../../labs/frameworks/vue/vue3-axios-msw/) |
| **Angular 17+** | Signals + Zone.js / Zoneless change detection | CSR, SSR + Hydration | Built-in DI, RxJS, NgRx, CLI schematics | [docker/angular/](../../labs/devops/docker/angular/) |
| **Svelte 5** | Compile-time runes (`$state`, `$derived`, `$effect`) | CSR, SSR (SvelteKit) | Tiny runtime, built-in transitions & stores | Lightweight alternative |

## Vue 3 Architecture Pattern (from `vue3-axios-msw`)

The [vuejs/vue3-axios-msw/](../../labs/frameworks/vue/vue3-axios-msw/) project demonstrates a clean layered frontend architecture:
- **HTTP Client + Interceptors**: Single Axios instance attaching bearer tokens, handling `401` refresh/logout globally, and normalizing error payloads.
- **Service Modules**: Pure functions per domain resource (`services/userService.js`) instead of calling `axios` inside `.vue` components.
- **Composables (`useApi`)**: Reusable Composition API hooks managing `loading`, `error`, and `items` state automatically.
- **MSW (Mock Service Worker v2)**: Intercepts network requests at the service-worker boundary during development and tests without changing application code.
- **JSDoc Type Hints**: Provides IDE autocomplete in JavaScript projects when full TypeScript migration is deferred.

```js
// Composable + Service separation (Vue 3 pattern)
import { ref } from 'vue';

export function useFetch(fetcher) {
  const data = ref(null);
  const loading = ref(false);
  const error = ref(null);

  async function execute(...args) {
    loading.value = true;
    error.value = null;
    try {
      data.value = await fetcher(...args);
    } catch (err) {
      error.value = err;
    } finally {
      loading.value = false;
    }
  }
  return { data, loading, error, execute };
}
```

## Next.js 15 & React App Router Essentials

Seen in [ai_editor/nextjs15-starter/](../../references/nextjs15-starter/) (Next.js 15.1, React 19, Tailwind CSS, Radix UI, Axios, `jose` JWT):
- **Server Components by default**: Keep database calls, secrets, and heavy markdown/formatting libraries on the server; add `"use client"` only at interactive leaves.
- **Turbopack dev server**: `next dev --turbopack` accelerates local HMR.
- **Tailwind CSS + CVA (`class-variance-authority`)**: Compose accessible Radix primitives with `clsx` + `tailwind-merge` (`cn(...)` helper) to avoid conflicting utility classes.

## Build, Styling & Performance Cheat-Sheet

```bash
# Vite (Vue / React) production build & preview
npm ci && npm run build && npm run preview

# Next.js 15 production workflow
npm run lint && npm run build && npm run start
```

- **State placement rule**: Keep server cache in TanStack Query/Pinia async stores, URL filters in query params, ephemeral UI toggles in local component state.
- **Code splitting**: Lazy-load route chunks (`defineAsyncComponent` in Vue, `React.lazy` or `next/dynamic`) and inspect bundle composition regularly.

## Common Pitfalls

- **Prop drilling & monolithic components**: Extract domain composables/hooks and Pinia/Zustand slices early.
- **Missing cleanup in `useEffect` / `watchEffect`**: Always pass `AbortController.signal` to `fetch`/`axios` to prevent race conditions when users navigate rapidly.
- **Hydration mismatches in SSR**: Never read `window`, `localStorage`, or `Date.now()` directly during initial server-rendered render paths.
- **Leaking `NEXT_PUBLIC_` / `VITE_` secrets**: Any env variable with a public browser prefix is bundled into client JS; keep API secrets in server-only handlers.

## Related Pages

- [Web & Other Languages (JS/TS)](../01-programming-languages/web-and-other-languages.md)
- [Backend Frameworks](./backend-frameworks.md)
- [Testing & Agentic Automation (MSW & E2E)](../10-automation/testing-and-agentic-automation.md)
- [11 — UI Design Systems (Tokens, Repos, Courses & Community Solutions)](../11-ui-design-system/README.md)
