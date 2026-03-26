# Walkthrough Client

Next.js frontend for Walkthrough-PR — a structured code review tool for GitHub pull requests.

## Tech Stack

- **Next.js 16.1.6** (App Router) with **React 19.2.3** and **TypeScript 5**
- **Tailwind CSS v4** with OKLch color system
- **Redux Toolkit** (auth only) + **React Query** (server data)
- **@base-ui/react** + **CVA** for UI components
- **@dnd-kit** for drag-and-drop
- **Shiki** for syntax-highlighted diffs

## Quick Commands

```bash
npm run dev       # Start dev server (port 3000)
npm run build     # Production build
npm run lint      # ESLint check
```

## Environment Variables

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
NEXT_PUBLIC_GITHUB_CLIENT_ID=<your-client-id>
NEXT_PUBLIC_GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback
```

## Architecture Rules

- [Project Structure](.claude/project-structure.md) — directory layout, file naming, page conventions
- [Component Patterns](.claude/component-patterns.md) — client directive, props, exports, UI stack
- [State Management](.claude/state-management.md) — Redux vs React Query vs local state

## Patterns

- [API Integration](.claude/api-integration.md) — axios client, service layer, type definitions, error handling
- [Auth Patterns](.claude/auth-patterns.md) — OAuth flow, session restore, AuthGuard, token handling
- [Styling](.claude/styling.md) — Tailwind v4, theme system, cn(), CVA, icons, responsive
