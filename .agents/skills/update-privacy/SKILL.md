---
name: update-privacy
description: Audit and update QuizPet privacy disclosures and consent text against actual data collection, OAuth, sessions, storage and external services. Use for privacy-policy synchronization; do not claim legal compliance.
---

# Update QuizPet Privacy Disclosures

Use the user's stated changes as context, then verify the current implementation. Read the root and relevant app CLAUDE.md files. All paths below are relative to the repository root; discover current owners if they move. Respond in the user's language; preserve each supported locale's language in product content.

## Establish the facts

- Inspect user, session, device, set, card and storage entities under backend/src/features/. Identify personal data, ownership, retention, deletion and backups; distinguish implemented behavior from intentions.
- Trace OAuth scopes and profile mapping in backend/src/features/auth/oauth/ and auth.service.ts. Verify whether provider tokens are stored, how application tokens are issued and how sessions are revoked. Do not assume previous behavior remains true.
- Trace cookies and browser storage in frontend/app/core/session/, server handlers and backend auth controllers/services. Verify cookie attributes where cookies are actually written, and distinguish essential session storage from optional tracking.
- Search frontend, backend, CMS and proxy configuration for analytics, logging, telemetry and external data recipients. Check token and OAuth-code handling in redirects and logs without printing secret values.
- Inspect CMS feedback or other forms when present: collected fields, recipients, persistence and deletion can affect disclosures even when unrelated to sign-in.

## Compare and update the owning sources

Find the privacy page and consent text in cms/scripts/seed/, CMS schemas/translations and the frontend auth UI. List concrete differences between disclosures and verified behavior. Follow the CMS release contract: update versioned content and supported locales together, and use a migration when an existing record needs changing with seed reset disabled. Do not patch generated types or create a separate frontend privacy route.

Cover collected data, purposes, OAuth permissions, cookies/storage, external recipients, retention, account deletion and material backup limitations. Do not invent retention periods, deletion guarantees, identity or contact details. Preserve existing placeholders unless the user supplies real values. Use today's date in the user's timezone for the last-updated field when the text changes.

If optional tracking appears, propose removing it; do not silently remove an integration or introduce a consent-management system. Essential session cookies alone do not justify adding a banner. Do not add marketing consent without an explicit product requirement.

## Verify and report

Run the checks required by CLAUDE.md for the changed sources, including the CMS contract checks and make precommit. Report actual failures and coverage gaps. Summarize the verified discrepancies, changed files and remaining decisions such as contact placeholders or legal review. Describe this as technical synchronization, not certification of legal compliance.
