## Shared AI skills (Codex and Claude Code)

All project skills live in `.agents/skills/` and are checked into Git with their
supporting files and licenses. Codex reads this directory directly;
`.claude/skills` is a relative symlink to it. There is no separate `.codex/skills`
copy to keep synchronized. This setup targets local Codex and Claude Code sessions.

After cloning the repository, run from its root (Node.js 22+ and Make required):

```bash
make skills-setup
make skills-list
```

No application dependencies, Docker, account credentials or network downloads
are needed for these commands. Git normally restores the link automatically;
setup verifies it and can recreate a missing link or a link checked out as text.
It refuses to overwrite an existing directory containing skills. On Windows,
use WSL and clone the repository inside its Linux filesystem.

Manage skills from the project root:

```bash
make skills-add SOURCE=/path/to/my-skill
make skills-remove NAME=my-skill
make skills-check
```

`SOURCE` is a local directory named after the skill, containing `SKILL.md` and
any supporting resources. Add copies the entire folder and refuses to overwrite
an existing skill. Remove deletes that skill for both agents. You can also create,
edit or delete folders directly in `.agents/skills/`; no synchronization command
is needed. Restart the agent session if its skill list has not refreshed.

To import a skill from GitHub, download or clone its repository, review the skill,
then pass its directory to `skills-add`. For example:

```bash
git clone https://github.com/anthropics/skills.git /tmp/anthropic-skills
make skills-add SOURCE=/tmp/anthropic-skills/skills/frontend-design
```

`frontend-design` is already included, so importing it again will be rejected.
For an update, check out the desired upstream commit in the downloaded repository,
then replace the vendored folder and review the diff. Keep upstream license files.
External skills are versioned snapshots: pulling this project never silently
updates them or runs an installer. Commit additions, edits and deletions together
with any associated documentation; a colleague receives the same files with Git.

| Skill | Purpose |
| --- | --- |
| `designer` | QuizPet UX, layouts, accessibility and UI architecture |
| `frontend-design` | Anthropic's imported visual-design guidance; keep its license and original files |
| `code-quality` | Implementation and refactoring within the project architecture |
| `code-review` | Review correctness, security, architecture and reuse without silently editing code |
| `update-privacy` | Synchronize privacy disclosures and consent text with verified behavior |

The former `code-reviewer` skill is consolidated into `code-review`.
Use `designer` for product UX and project constraints, adding `frontend-design`
when defining a visual direction. Repository rules and the user's brief govern
implementation; imported aesthetic guidance does not replace them.

Project workflows, including the former `update-privacy` command, are shared skills
in `.agents/skills/`. Invoke it as `/update-privacy` in Claude Code or
`$update-privacy` in Codex, followed by a description of what changed. Add future
shared workflows here instead of `.claude/commands/`. Personal permissions remain
in the ignored `.claude/settings.local.json`.

## Storage (Google Drive)

Both the backend and Strapi keep their files on Google Drive, mounted with rclone inside the containers:

| Service | Mount point | Remote (default) |
|---|---|---|
| `backend` | `/storage` | `RCLONE_STORAGE_REMOTE` — `gdrive:` |
| `cms` | `/opt/app/public/uploads` | `RCLONE_CMS_REMOTE` — `gdrive:cms` |

On the Drive side this gives one tree: user files in the root, Strapi media in `cms/`, database dumps in `db-backups/`.

Before the first start create `rclone/rclone.conf` with a remote named `gdrive`:

```bash
make rclone-auth
```

`make dev` and `make prod` refuse to start without that file. The entrypoints mount the remote before the
application starts, fail loudly instead of writing next to an unmounted directory, and stop the container when the
mount disappears, so a restart never leaves the app writing to the container filesystem.

Moving existing Strapi media from the old `cms-uploads` volume to Drive (one-off, before the first start of the new
`cms` image):

```bash
make cms-uploads-migrate
```

Useful while debugging:

```bash
sudo chown -R petya:petya /home/petya/projects/quizpet/
du -sh /root/.cache/rclone
```



```bash
docker compose exec -T backend sh -lc 'cat /storage/db-backups/db-backup-2026-04-13_11-37-06.sql' > ./backup.sql && docker compose stop backend && docker compose exec db sh -lc 'PGPASSWORD="$POSTGRES_PASSWORD" psql -U "$POSTGRES_USER" -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '\''$POSTGRES_DB'\'' AND pid <> pg_backend_pid();"' && docker compose exec db sh -lc 'PGPASSWORD="$POSTGRES_PASSWORD" psql -U "$POSTGRES_USER" -d postgres -c "DROP DATABASE IF EXISTS \"$POSTGRES_DB\";"' && docker compose exec db sh -lc 'PGPASSWORD="$POSTGRES_PASSWORD" psql -U "$POSTGRES_USER" -d postgres -c "CREATE DATABASE \"$POSTGRES_DB\";"' && docker compose exec -T db sh -lc 'PGPASSWORD="$POSTGRES_PASSWORD" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < ./backup.sql && docker compose start backend
```


ps aux | grep "nuxt build"
kill 632955 641952
kill -9 632955 641952

## Strapi CMS

Strapi runs as the `cms` service and is available through the frontend proxy at `http://localhost:4999/cms/admin`.

Before the first start, copy the CMS variables from `.env.example` to `.env` and replace every placeholder with a random secret. Keep the same secret values between deployments; changing them invalidates existing Strapi sessions and API tokens.

On a cold start with an empty `db-data` volume, PostgreSQL creates the database configured by `CMS_DATABASE_NAME` through `initdb/01-create-databases.sh`. Initialization scripts do not run for an existing PostgreSQL volume, so create the CMS database manually before deploying this change to an existing environment. The production deploy command preserves the `db-data` volume.

The daily database backup job writes separate `db-backup-*.sql` and `cms-backup-*.sql` files to `db-backups` on Drive and keeps the two newest files for each database. These SQL dumps contain the databases only; Strapi media lives next to them in `cms/`.

Use `make down` to stop the stack without deleting data. `make reset` also deletes the PostgreSQL volume and must not be used in production; files on Drive are never touched by it.

Create and edit content types in development mode. The production admin panel intentionally does not expose the Content-Type Builder.


```jaml
    NUXT_PUBLIC_CMS_API_URL: ${NUXT_PUBLIC_CMS_API_URL:?NUXT_PUBLIC_CMS_API_URL is required}
    networks:
      shared_network:
        aliases:
          - "${PROJECT_PREFIX}-frontend"
      internal_network:
        aliases:
          - "${PROJECT_PREFIX}-frontend"
```

## Nginx

Nginx runs as its own `nginx` service and is the entry point of the stack on port 4999. Configs live in `nginx/`: `nginx.conf` for prod, `dev.nginx.conf` for dev, each with its own Dockerfile.

The external reverse proxy must point at `${PROJECT_PREFIX}-nginx:4999` on `shared_network`; the `frontend` container is internal only and serves Nitro on `${FRONTEND_PORT}`.

In prod the frontend copies `.output/public` into the shared `frontend-static` volume on every start, and nginx mounts it read-only to serve `/_nuxt/` and images.

## Production telemetry

SigNoz receives telemetry from `quizpet-browser`, `quizpet-frontend`,
`quizpet-backend`, and `quizpet-cms`. Trace Explorer shows one tree for a
sampled request and its actual downstream work. A browser request to NestJS
does not also involve Strapi unless that request calls it. The initial page
navigation starts before browser instrumentation runs, so its SSR trace has
its own root.

NestJS, Nuxt SSR and Strapi use the local npm package `@quizpet/telemetry`
from `monitoring/node`. Each app's `.npmrc` sets `install-links=true`, so
`npm ci` copies the package into `node_modules` and installs its
dependencies from the app lockfile; Docker builds receive the package
source through the `otel_source` build context. Each app initializes it in
its own server entry before the framework loads: NestJS in `main.ts`,
Strapi in `server.ts` (compiled to `dist/server.js`, which starts Strapi
through `createStrapi`), and Nuxt in the Nitro plugin
`server/plugins/00.telemetry.ts`. Nitro traces the imported package into
`.output/server/node_modules`. `make dev` and `make prod` rebuild the
images, so changes in `monitoring/node` reach every service without an
extra step.

The browser and Node.js sample about 10% of root traces. W3C trace context
links same-origin browser requests and internal calls. A client span such as
`GET quizpet-backend /backend/sets/:id` identifies the destination. Inspect
`service.name` for the caller, `peer.service` for the destination and
`page.route` for the originating page when available. On server spans
`service.name` identifies the receiver. No endpoint list is required. Short lowercase
segments with hyphens or underscores and versions like v2 are preserved.
Numeric IDs, UUIDs and other nonmatching segments become :id. Query
strings and fragments are discarded. Page sources keep only the first
segment. A short lowercase slug is indistinguishable from a static route,
so keep sensitive values out of URL paths.
The public browser relay validates and rebuilds attributes independently.
Browser data is client-reported and may be incomplete.

Node HTTP logs include method, route, status and `duration_ms` independently
of trace sampling. HTTP 4xx and requests taking at least 1 s produce WARN,
5xx produce ERROR. Only sampled traces can be opened from a log. Look for
`duration_ms >= 1000` or `http.status_code >= 500` in Logs Explorer.
PostgreSQL spans retain safe parameterized templates. Redis command spans
show the operation without keys, arguments or results. Database containers
appear in Metrics and Logs. Their client spans belong to the calling app.

Refresh the copied local package with `npm ci` in each app after changes.

Deploy main-nginx first so its private Nginx status endpoint is available.
For PostgreSQL metrics, create a dedicated monitoring role in the existing
database. In an interactive `psql` session run:

```sql
CREATE ROLE quizpet_monitor LOGIN;
GRANT pg_monitor TO quizpet_monitor;
\password quizpet_monitor
```

Store its password as `OTEL_POSTGRES_MONITOR_PASSWORD` in the main-nginx
production `.env`. The role needs connection access to the
databases it monitors. Deploy QuizPet, generate some web traffic, then open
**Traces** and filter by `service.name = 'quizpet-backend'` or
`service.name = 'quizpet-browser'`. Open a trace row and expand its child
spans. Verify infrastructure and runtime signals in **Metrics** and filtered
diagnostics in **Logs**. Set short data retention in SigNoz before deploying.
