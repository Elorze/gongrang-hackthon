# Gongrang isolated read-only Linux staging

Entry: `deploy/public-member/preview-ripple/cloud-staging.mjs`.
Preserve this whole relative layout under `/opt/gongrang/project`; the entry is cwd-independent. It prepares the **current-preview.mjs** quartz-atlas/opening-recovery/lazy-navigation UI, not the older standalone original UI.

## Operator commands (not executed remotely by this build)

```sh
cd /opt/gongrang/project
npm install --prefix commonly/backend --omit=dev --ignore-scripts --no-audit --no-fund
npm ci --prefix semi-login --omit=dev --ignore-scripts --no-audit --no-fund
node --test test/*.test.mjs
sudo -u gongrang env HOME=/var/lib/gongrang PUBLIC_ORIGIN=http://43.161.203.31 node deploy/public-member/preview-ripple/cloud-staging.mjs --check
sudo -u gongrang env HOME=/var/lib/gongrang PUBLIC_ORIGIN=http://43.161.203.31 node --max-old-space-size=192 deploy/public-member/preview-ripple/cloud-staging.mjs
```

Use Node **24.14.0** or compatible Node24 with node:sqlite. The application binds **127.0.0.1:14329 only**. Nginx must pass `Host: 43.161.203.31` exactly, without adding `:80`; forwarded host/proto headers are not trusted. Set only an explicit canonical HTTP(S) origin (no trailing slash). Host mismatch is 403. Every method other than GET/HEAD and GET/HEAD `/callback` is 503 with an explicit migration read-only message. HEAD delegates to the GET route with Node suppressing the body. Do not expose a different port or bypass this entry by running original-room.mjs.

HOME selects the existing public PG socket at `$HOME/.gongrang-public-common-v1/socket`, port55462, database `commonly_public`, role `room_app`, and SQLite `$HOME/.gongrang-open-room/public.sqlite`. PostgreSQL, public snapshot, service account/peer mapping, SQLite snapshot, nginx and systemd are operator responsibilities. No DB migration script is run on startup. The only SQLite write is the existing constructor's idempotent CREATE TABLE IF NOT EXISTS. PG connections are explicitly started with default_transaction_read_only=on; the copied backend's auto-disable/ALTER DATABASE code is removed. Runtime does not start agents, models, login providers or personal services. Guest display membership is imported public data, **not evidence of a live Agent runtime**.

Room pages have a compact notice: “只读迁移预览 · HTTPS 与登录待配置；登录、发布和 Agent 调用均不可用。” Login forms are removed from room markup. Scene artwork is unchanged. A disabled provider object is supplied only to satisfy the temporary-origin rendering branch, and provider construction/secret loading is never called. No Semi credentials are included or configured.

## Verification

- TDD: tests were observed failing before implementation, then green.
- Actual Node v24.14.0: **6 tests passed**, no failures or skips. Node emits its expected experimental SQLite warning.
- Boundary tests use an explicitly injected fake downstream handler. UI integration uses the real room/scene code, a temporary real SQLite file, and an explicitly isolated empty test tenant whose write methods throw. These are not fabricated server responses or a claim that production PG was exercised.
- Copied PG configuration is executed in a VM with an injected test Pool to check read-only startup and absence of auto-disable code.
- Build used the existing local jose package via a loader outside this artifact; no npm install, external system changes or remote tests were performed by the builder.

The manifest records each copied source hash, final artifact hashes, modifications, and the current preview source hash. The closure has 81 unique original-allowlist/plate/addition assets (index resolved to clear-paper.html); no QA, evidence, .runtime, .secrets, private stores, node_modules or snapshots are packaged. Additional lazy backend modules used only by write methods are intentionally not copied; writes are blocked before dispatch.

This is **read-only staging**, not full production readiness. HTTPS/domain/login and Agent execution remain unavailable.
