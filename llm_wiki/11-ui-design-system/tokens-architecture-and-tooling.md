# Design Tokens, Architecture & Tooling Cheat-Sheet

[<- Back to Design Systems](./README.md) | [Master Index](../README.md)

Hands-on technical patterns for token architecture, W3C DTCG `2025.10` compliance, modern CSS cascade/theming, composable component APIs, and automated CI quality gates.

## 1. Token Tier Architecture (Keep It Lean)

| Tier | Purpose | Example | Allowed Consumers |
|---|---|---|---|
| **1. Primitive (Global)** | Raw palette, scale, font, and radius values | `color.primitive.blue.600` (`#2563eb`) | Semantic tokens **only** (never components directly) |
| **2. Semantic (Alias)** | Contextual UI intent mapped across themes/brands | `color.semantic.bg.action -> {color.primitive.blue.600}` | Components, layouts, utilities |
| **3. Component (Optional)** | Narrow escape hatch for genuinely unique widgets | `button.primary.bg -> {color.semantic.bg.action}` | Specific component only — add sparingly to avoid picker fatigue |

> **Golden Rule**: Component CSS binds **exclusively** to semantic tokens (`Component -> Semantic -> Primitive`). Enforce with ESLint/Stylelint rules rejecting raw hex codes and primitive references inside feature/component stylesheets.

## 2. W3C DTCG `2025.10` JSON Format

The stable [W3C DTCG `2025.10` specification](https://www.designtokens.org/tr/2025.10/format/) (Oct 2025) mandates **`$`-prefixed keys** and **structured value objects** — flat hex strings (`"#2563eb"`) and dimension strings (`"16px"`) are legacy draft formats, not strict `2025.10`:

- **[Color Module](https://www.designtokens.org/tr/2025.10/color/)**: `{ "colorSpace": "srgb" | "oklch" | "display-p3" | ..., "components": [...], "alpha"?: 0..1, "hex"?: "#rrggbb" }`.
- **Dimension**: `{ "value": number, "unit": "px" | "rem" }`.

```json
{
  "color": {
    "$type": "color",
    "primitive": {
      "blue": {
        "600": {
          "$value": {
            "colorSpace": "srgb",
            "components": [0.1451, 0.3882, 0.9216],
            "hex": "#2563eb"
          }
        }
      },
      "neutral": {
        "0": {
          "$value": { "colorSpace": "srgb", "components": [1, 1, 1], "hex": "#ffffff" }
        },
        "950": {
          "$value": { "colorSpace": "srgb", "components": [0.0353, 0.0353, 0.0431], "hex": "#09090b" }
        }
      }
    },
    "semantic": {
      "bg": {
        "canvas": {
          "$value": "{color.primitive.neutral.0}",
          "$description": "Default page surface"
        },
        "action": {
          "$value": "{color.primitive.blue.600}",
          "$description": "Primary interactive button background (5.17:1 contrast with #ffffff)"
        }
      }
    }
  },
  "space": {
    "$type": "dimension",
    "md": { "$value": { "value": 16, "unit": "px" } }
  }
}
```

**Toolchain Version Check** *(snippet above built cleanly with exit code `0` in both real CLIs on Node `v20.18.0`; note Node-version warnings below)*:
- **[Style Dictionary v5](https://github.com/style-dictionary/style-dictionary/releases/tag/v5.8.1)** (`v5.8.1` as of late 2026; declares `engines.node >= 22.0.0`, emitting `npm warn EBADENGINE` on Node `20.18.0`, though snippet builds succeeded): `v5.3.0` added DTCG `2025.10` structured color objects (all 14 color spaces), `v5.4.0` added dimension objects, and `v5.7.0` added `duration` and `$root` support (with backward compatibility for legacy strings). Per the [v5 migration guidelines](https://styledictionary.com/versions/v5/migration/), token references must target valid tokens (not non-token leaf nodes), and `css/variables` resolves aliases to literal hex unless `outputReferences: true` is set (verified to emit `var(--color-primitive-*)`). Note: in extended tests, the default `css` transform group serialized `oklch` colors to `rgba(...)` fallback and `150ms` duration to `0.15s`.
- **[Terrazzo](https://terrazzo.app/docs/)** (`@terrazzo/cli@2.11.0` + `@terrazzo/plugin-css`, formerly Cobalt UI): Built natively for DTCG `2025.10` validation (`tz check`), CSS/Sass/JS/Swift/Tailwind outputs, and wide-gamut colors. Requires a config file (`terrazzo.config.ts`/`.mjs` via `npx terrazzo init`; bare `tz build` exits `1`). Preserves `var(--*)` aliases automatically, emits sRGB objects as `rgb(%)`, and preserves `oklch(...)` and `150ms` verbatim. *(When invoked with `--config` on Node `v20.18.0`, Terrazzo logged: `Node 22.0 and older will no longer work in the next major release of Terrazzo`.)*

## 3. Modern CSS Layering, Theming & RTL Logical Properties

```css
/* Explicit cascade hierarchy prevents specificity wars with legacy CSS or third-party libs */
@layer reset, tokens, base, components, utilities;

@layer tokens {
  :root {
    color-scheme: light dark;
    --bg-canvas: light-dark(#ffffff, #09090b);   /* 19.9:1 light / 19.06:1 dark */
    --fg-primary: light-dark(#09090b, #fafafa);
    --bg-action: #2563eb;                       /* 5.17:1 contrast with #ffffff */
    --fg-on-action: #ffffff;
    --z-dropdown: 100;
    --z-modal: 1000;
    --z-toast: 1500;
  }
}

@layer components {
  .ds-card {
    background: var(--bg-canvas);
    color: var(--fg-primary);
    /* Logical properties flip automatically when dir="rtl" */
    padding-block: 1rem;
    padding-inline: 1.25rem;
    border-inline-start: 3px solid currentColor;
  }

  /* WCAG 2.2: keyboard-only high-contrast ring, never blanket outline: none */
  .ds-button:focus-visible {
    outline: 2px solid var(--fg-primary);
    outline-offset: 2px;
  }

  /* WCAG 2.2 SC 2.5.8: decouple small visual icon from >= 24x24px hit target */
  .ds-icon-btn {
    position: relative;
    min-inline-size: 24px;
    min-block-size: 24px;
  }
}
```

## 4. Composable Component APIs (`cn()` + CVA + Compound Pattern)

Matches the stack in [`../../ai_editor/nextjs15-starter/`](../../references/nextjs15-starter/) (Tailwind CSS `3.4.1`, `class-variance-authority`, `clsx`, `tailwind-merge`). Note two Tailwind v3.4 gotchas caught by compiling against that starter: include **`focus-visible:outline`** (without it, `outline-2` emits no `outline-style: solid`), and pair `dark:` utilities with a **`.dark` root class** (because `tailwind.config.ts` sets `darkMode: ["class"]`).

```tsx
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Note: ai_editor/nextjs15-starter defines cn() in lib/utils.ts;
// shadcn/ui also moved to importing from the standalone `cn` package in Sep 2026.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-[var(--bg-action)] text-[var(--fg-on-action)]',
        ghost: 'bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-800',
      },
      size: {
        sm: 'min-h-8 px-3 text-sm',
        md: 'min-h-10 px-4 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  }
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
```

**Avoid prop explosion** (`<Card title="..." icon="..." badge="..." footerAction="..." />` with 30+ booleans). Compose sub-components instead (and prefer semantic heading tags like `<h3>` inside `Card.Title`, unlike the starter's `<div>`):

```tsx
<Card>
  <Card.Header>
    <Card.Title>Billing</Card.Title>
  </Card.Header>
  <Card.Body>Plan details</Card.Body>
  <Card.Footer>
    <Button>Upgrade</Button>
  </Card.Footer>
</Card>
```

## 5. Preventing SSR Dark-Mode Flash (FOUC)

Run a tiny blocking inline script inside `<head>` **before hydration** so the first paint applies `data-theme`, `color-scheme` (for CSS `light-dark()`), **and** the `.dark` class (for Tailwind `darkMode: ["class"]` / `next-themes`):

```html
<script>
  try {
    const t = localStorage.getItem('theme') ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = t;
    document.documentElement.style.colorScheme = t;
    document.documentElement.classList.toggle('dark', t === 'dark');
  } catch (_) {}
</script>
```

## 6. Automated CI Pipeline Checklist

1. **Token Validation**: Build with Style Dictionary v5 or Terrazzo; fail CI if any compiled CSS file still contains unresolved `{alias}` strings.
2. **Token Diff Gate**: Compare generated `--*` custom properties against `main` on every PR so designer renames cannot silently delete variables used in production.
3. **Static & Lint Checks**: Block hardcoded hex colors, primitive tokens inside component CSS, and physical `margin-left`/`padding-right` rules where RTL is required.
4. **Testing Matrix**:
   - **Unit / ARIA logic**: React Testing Library / Vitest (note: JSDOM skips layout, painting, and computed contrast).
   - **Real-browser & Visual**: [Playwright `toHaveScreenshot()`](https://playwright.dev/docs/test-snapshots) inside a pinned Docker image (eliminates macOS vs Linux font-aliasing flakes) **or** Storybook + [Chromatic TurboSnap](https://www.chromatic.com/docs/turbosnap/).
   - **Accessibility**: Automated `axe-core` checks plus manual keyboard/screen-reader verification on Dialog, Combobox, Tabs, and Data Table.
5. **Versioning & Releases**: Use **Changesets** in pnpm/Turborepo/Nx monorepos so visual/API breaking changes require explicit `major` bumps and generated changelogs.

## 7. Quick CLI Reference

```bash
# Add copy-in React components (Base UI is default since July 2026; pass -b radix for Radix)
npx shadcn@latest init -b radix
npx shadcn@latest add button dialog

# Build cross-platform tokens (Style Dictionary v5.8.1 — set outputReferences: true to keep var() aliases)
npx style-dictionary build --config config.json

# Validate and build with Terrazzo v2.11.0 (requires terrazzo.config.ts/.mjs + @terrazzo/plugin-css; create via: npx terrazzo init)
npx tz check
npx tz build

# Changesets workflow: 1) developer records intent in PR, 2) release CI versions & publishes
npx changeset
# (after merge, inside release workflow)
npx changeset version
npx changeset publish
```
