---
name: designer
description: Design or critique QuizPet UI/UX, including user flows, responsive layouts, visual hierarchy, accessibility and component choices. Use for product design decisions; implement only when the user requests implementation.
---

# QuizPet UI/UX Design

Read the root and frontend CLAUDE.md before proposing implementation. Treat the current UI, installed packages and theme configuration as the project contract; verify them rather than assuming a fixed list of layouts or components. Paths below are relative to the repository root.

## Design within the product

- Identify the user's task, audience and relevant screen states. Use existing product context and content; ask only when a missing decision materially changes the result.
- For changes to an existing screen, preserve its established visual language unless a redesign is requested. For a new visual direction, use the adjacent frontend-design skill for aesthetic guidance while keeping QuizPet's architecture and content contracts.
- Start with mobile layout and content hierarchy. Check long Ukrainian and English text, narrow screens, keyboard focus, contrast, touch targets, reduced motion and dark mode where supported.
- Include relevant loading, error, empty, disabled and success states. Hover must not be the only way to discover an action.
- Prefer installed Nuxt UI components, existing shared components and semantic theme tokens. Use the existing spacing scale and icon system. Introduce custom styling or motion only for a concrete requirement that existing facilities cannot express.

## Fit the current architecture

- Presentational components used by one feature belong in frontend/app/features/<name>/components/; screen widgets belong in that feature's widgets/ directory.
- Domain-independent shared UI belongs in frontend/app/shared/components/. Application chrome belongs in frontend/app/shell/. Cross-cutting CMS and session infrastructure belongs in frontend/app/core/.
- Keep data orchestration in the owning feature's composables. Do not introduce feature-to-feature imports or business logic in page markup.
- CMS owns page routing, blocks and translations. Follow the root CMS contract for changes to pages, widgets or copy; do not add standalone page routes or hardcoded localized strings as shortcuts.

## Deliver the requested result

For design advice, explain the layout and the few decisions that matter; do not write code automatically. For a critique, tie each issue to a visible element, its user impact and a concrete correction. For authorized implementation, edit the project and run its required checks. Inspect the rendered result at relevant viewport sizes when browser tools are available; report any visual verification gap.
