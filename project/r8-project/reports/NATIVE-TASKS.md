# Native PG task candidate (not deployed)

## Outcome

The original task UI and database lifecycle already exist. This candidate does not invent a task model, UI, user or paid-order service. The real `workspace-ui.mjs` renders create-from-message, claim and complete/result forms. `original-room.mjs` binds the actor to its origin-bound session and calls `room_task`; the SQL function checks human pod membership, locks transitions and atomically calls `room_post` to reply to the exact source.

The cloud blockers are outside that UI:

1. `createReadOnlyHandler` rejects all POST with 503, as designed for HTTP staging.
2. `cloud-ui.mjs`'s route allowlist contains no task POSTs.
3. The copied PG pool defaults every connection to read-only. Merely allowing POST would still leave writes unavailable.
4. The lazy `roomPage` is explicitly a guest renderer (`workspaceMarkup(..., false, ...)`). Authenticated task requests must continue to the existing session-aware native room renderer (or a separately reviewed session-aware adapter); do not reuse that guest response as a logged-in board.

## Small mergeable production addition

`deploy/public-member/tenant/native-task-writes.mjs` exports `createNativeTaskWriter({pool,origin})`. It refuses noncanonical/non-HTTPS origins, executes the existing ACL assertion, and wraps the existing parameterized `room_task` call in `BEGIN READ WRITE` / `COMMIT`, with rollback/release on error. It does not change shared pool defaults, database settings, schemas or grants. It is deliberately not imported by read-only staging.

The authenticated HTTPS entry owner can compose it after `openTenant()` and provider initialization, from a module under `deploy/public-member/preview-ripple/`:

```js
import {createRequire} from 'node:module';
import {createNativeTaskWriter} from '../tenant/native-task-writes.mjs';
const require=createRequire(new URL('../../../commonly/backend/package.json',import.meta.url));
const {pool}=require('./dist/config/db-pg.js'); // exact existing store pool
// Only in the authenticated HTTPS runtime, never cloud-staging.mjs:
tenant.task=await createNativeTaskWriter({pool,origin});
```

In that entry's authenticated route allowlist dispatch exactly `POST /room-tasks/create`, `POST /room-tasks/claim`, `POST /room-tasks/complete` to `inner.emit('request',req,res)`. Preserve the inner exact Host/Origin checks, content-type/body/field validation, session actor, and SQL error mapping. Keep all unrelated APIs closed. Do not put those POSTs through the unchanged `createReadOnlyHandler`, which must continue refusing mutations in read-only mode. Sessionless direct calls should be 401, foreign Origin 403, invalid transitions 409; authenticated task forms redirect to `/v2/public#board` after success.

This module addresses tasks only. Restoring `/messages`, login/callback and logout requires the separately owned HTTPS/Semi gateway. A new identity is not a pod member until its intentional first public post; task controls must not manufacture that membership. Existing current members can create a task from any valid message in the single public pod. Repeated **creation** is not idempotent by design (subject to the existing rate limit); repeated claim/completion is rejected. No schema migration is required when the restored PG snapshot already has `room_tasks` and the three slice functions; a missing or overprivileged schema fails startup preflight. Do not rerun historical `slice.sql` on an existing production database.

## Actual verification

- `node --test test/native-task-writes.test.mjs test/staging-policy.test.mjs test/staging-pg.test.mjs test/staging-ui.test.mjs`: **9 passed**, zero failures/skips. A missing-writer test was observed red before implementation. Writer success/error transaction sequencing uses an explicitly stubbed unit pool; the smoke independently exercises the writer's real-PG failure rollback and read-only-default preservation.
- `test/native-task-smoke.mjs`: real local PG16 schema/public-record mirror, database-level ACL copied separately, role set to `room_app`, fixture changes enclosed in an outer transaction and rolled back. The original database is only read/dumped. A deliberately introduced extra grant is rejected by the real privilege assertion, then rolled back.
- Real native browser forms are rendered from the unchanged production bundle in an isolated Ego browser taskspace. Actual native form clicks/serialization are submitted to the real original HTTP handler on **127.0.0.1:17435**. These are offline DOM controls + Node HTTP requests, not a browser HTTPS navigation or secure-cookie acceptance test.
- Sessions use an explicitly synthetic provider and temporary SQLite identities 900001/900002/900003. No Semi credential, real subject mapping or production session is read. Synthetic auth is confined to this test script, not a new production bypass.
- Verified create/source/creator; board display; claim; duplicate/second claimant rejection; owner-only completion; nonempty result; exact result text, author, parent and root; one attributable reply; duplicate completion rejection; source/result links beyond 100 newer messages; failure atomicity; anonymous 401; foreign Origin 403; signed-in nonmember 403; source/field/actor-injection validation; direct DELETE denial.
- Original public message digest, task count, table ACL digest and database ACL were unchanged before/after. Disposable DB and SQLite are deleted, local server and browser taskspace closed. `reports/native-task-smoke.json` is the machine-readable evidence.

### Reproduce locally

Use Node24, PG16 CLI and the existing socket. The script requires explicit local dependency paths; dependencies are not vendored in this candidate. For a clean candidate, install its declared dependencies normally, or temporarily link only `semi-login/node_modules` to the already-installed local package directory. Remove that link after testing; it is not a merge artifact.

```sh
NATIVE_PG_BIN=/Users/wcici/Projects/gongrang-spike/commonly/.runtime/bin/Postgres.app/Contents/Versions/16/bin \
NATIVE_PG_MODULE=/Users/wcici/Projects/gongrang-spike/commonly/backend/node_modules/pg \
NATIVE_EVIDENCE="$PWD/reports/native-task-smoke.json" \
node test/native-task-smoke.mjs
```

The script fixes `PGUSER=wcici`, the existing publiccluster Unix socket/port, and a `room_check_native_<pid>` database name; no remote operations. It needs `ego-browser` and the installed app. Expected warnings: Node experimental SQLite and pg_dump's circular-message-FK notice (restoration explicitly disables triggers in the disposable DB).

## Merge scope and remaining gates

Only merge these additions, not this candidate's stale copies of files owned by parallel agents:

- `deploy/public-member/tenant/native-task-writes.mjs`
- `test/native-task-writes.test.mjs`
- `test/native-task-smoke.mjs`
- `reports/native-task-smoke.json`
- `reports/NATIVE-TASKS.md`

No `workspace-ui.mjs`, source JSX, original gateway, cloud UI/policy, PG config, production data, Semi candidate or main project was modified by this work. Parent owns composition, review and deployment. Public HTTPS origin + approved Semi callback/provider registration, real user consent/return and session-aware board rendering remain release gates. No real account or public task publication was performed; no live agent execution, payment readiness or deployment is claimed.
