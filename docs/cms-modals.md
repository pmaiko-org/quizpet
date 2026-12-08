# CMS modals

`Modal` is localized editorial content with a stable key, Draft & Publish, a restricted widget Dynamic Zone, responsive display settings, and optional automatic display rules. `Feedback` is operational data and is never removed by the editorial seed reset. It exposes a create-only endpoint; no public collection routes are registered.

## Opening and ownership

Use `useCmsModal().open("cms:feedback")` or a CMS Link's `modal` relation. A widget registers its own panel with a lazy component loader, reactive props, display settings, and an optional `beforeClose` callback. `SetsListWidget` registers `widget:<instanceKey>:filters`. Instance keys must be unique within a page.

The repeated `modal` query parameter stores up to five ordered identifiers. Manual opens push history; closes replace the current entry. Back and Forward restore ordinary URL history, including the filters recorded in that entry. Reopening raises an existing window. Nested CMS actions record their parent; closing a parent closes its descendants.

A single Nuxt UI dialog owns focus isolation and scroll locking. Its keyed content layers retain lower open instances and make them inert. Closing a layer immediately aborts background work and removes its instance after the leave transition. No KeepAlive or hidden closed content is used.

## Loading boundaries

The URL coordinator is client-only. The host, renderer, feedback form, filter panel, and their additional dependencies use dynamic imports. Modal-only widgets are excluded from the page registry and page Dynamic Zone, so they cannot enter the SSR widget graph. The modal registry reuses the existing content widgets without importing the page registry.

The build manifest disables speculative prefetch for modal entry points and their static dependency closures. Actual page preloads remain enabled, so shared components still load when the page renders them.

SSR returns the underlying page without modal content, even for a direct modal URL. CMS Link fields select a Modal relation in the admin. Public responses project that relation to `modalKey` only; modal blocks, translations, and display settings are not populated with page or bootstrap requests. After hydration, candidates are fetched as metadata only; selected content is fetched when an opening actually occurs. Panel translations and filter option requests start when the filter panel mounts. Updating only `modal` does not change the applied filter query. The filter panel owns a fresh draft on every mount. Apply writes all filters to the URL in one navigation and closes the panel; clearing only resets the draft, and closing without applying discards it. The language selector lives on the login page and the application shell, outside modal headers.

Each content opening revalidates through the server CMS cache. Client content identities are retained in a bounded 20-entry cache, never including form values or submissions. Preview has a separate request context and never stores or reuses client content snapshots. The server response marks draft/published content; a draft response bypasses the client cache even if the client preview state is stale. Publication and CMS startup trigger revalidation. Modal resources do not use stale fallback after invalidation.

## Display and automatic opening

Mobile settings apply below 768px. Size choices are sm, md, lg, and fullscreen; animation choices are none, fade, and four slide directions. Reduced-motion preference disables animation. Resizing does not remount the form.

Automatic rules select pages, audience, delay, priority, frequency, and campaign version. Only the highest-priority eligible candidate is scheduled. An occupied stack prevents automatic opening for that page visit. Frequency is recorded after content resolves, in sessionStorage, localStorage, or memory when storage is unavailable. Manual opening ignores automatic frequency. All CMS editorial modal content is public; audience controls automatic targeting, not authorization. Functional endpoints enforce their own domain authorization.

## Feedback

The form accepts an optional name (100 characters), email (254), and a message (1–5000 trimmed characters). Unsaved content requires confirmation before closing or navigating away. Locale switching reloads the document, retaining query parameters and the hash. A filled, unsent form uses the browser unload confirmation; continuing discards its values. Closing discards the draft; reopening creates a new instance.

Submission IDs are UUIDs. PostgreSQL transaction advisory locks serialize duplicate requests and per-sender rate checks; the unique submission ID prevents duplicate rows. Identical retries succeed; reuse with different form data returns 409. A salted sender hash limits submissions to five per ten minutes, without storing the raw IP address. Public collection reads are unavailable. Aborting the client request does not undo a committed submission.

## Verification

Run `make precommit`, build the frontend, then run `npm --prefix frontend run check:modal-bundle`. The bundle check verifies modal components are outside the initial entry graph and modal markup/form components are absent from the server build. Browser acceptance covers direct links, both locales, desktop/mobile layouts, feedback persistence and dirty guards, filter preservation, history, stacked windows, select portals, and unmount after exit.

The admin uses native Strapi conditional fields to hide automatic display settings when automatic opening is disabled. Labels and help text are configured at bootstrap while preserving the rest of the editor layout. Legacy string keys are snapshotted before schema sync, then restored as relations for each owner locale and publication state without publishing editorial drafts.
