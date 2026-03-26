# Styling

## Tailwind CSS v4

- Import: `@import "tailwindcss"` in `app/globals.css` — **no separate tailwind.config file**
- PostCSS: `@tailwindcss/postcss` plugin
- Animations: `tw-animate-css` package

## Theme System

CSS variables defined in `app/globals.css`:

```css
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --primary: oklch(0.5 0.22 264);
  /* ... */
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --primary: oklch(0.65 0.22 264);
  /* ... */
}
```

- Color space: **OKLch** (perceptually uniform)
- Semantic tokens: `primary`, `secondary`, `muted`, `accent`, `destructive`
- Surface tokens: `background`, `foreground`, `card`, `popover`, `sidebar`

## cn() Utility (`lib/utils.ts`)

```tsx
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- `clsx` — conditional class joining
- `twMerge` — deduplicates conflicting Tailwind classes
- Used in all components for className composition

## CVA (Component Variants)

```tsx
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva("base-classes", {
  variants: { variant: { default: "...", secondary: "..." } },
  defaultVariants: { variant: "default" },
});
```

## Icons

- Library: `lucide-react`
- Sizing: Tailwind `size-N` classes (e.g., `<FileIcon className="size-4" />`)
- Color: inherited from parent text color or explicit Tailwind class

## Responsive

- Sidebar hidden below `lg:` breakpoint
- Max width: `max-w-screen-xl` for main content, `max-w-5xl` for PR detail

## Syntax Highlighting

- Library: `shiki` with `github-light` / `github-dark` themes
- CSS: dual-theme support via `.shiki` class in `globals.css`
- Block-level highlighting for correct multi-line syntax context
