# CR-PACK-01: clean source rebuild

Requires Python 3 and Node.js >=22 with npm, network access to the registries named by the shipped package-lock.json files, and sufficient build memory/disk. npm dependencies are not bundled; npm ci uses the unmodified locks and verifies registry integrity. No existing workspace, node_modules link, maintenance-runtime directory, old evidence or database is required.

1. Verify the SHA256 of this source archive against the separately supplied SHA256SUMS.
2. Extract it into a new empty directory. Archive members are ordinary relative files; do not overlay a previous build.
3. From any cwd execute `python3 /absolute/path/to/extracted/rebuild.py`.

The script verifies every SOURCE-MANIFEST.json payload SHA before installing independent physical backend/frontend dependency trees (`npm ci --include=dev --ignore-scripts --no-audit --no-fund`), compiles the backend, builds frontend-cloud for `https://dialog-wagon-victorian-controlled.trycloudflare.com` and frontend for `https://localhost:14643`, then invokes both real packers. Builds are sequential because the existing SEO generator uses `build/`; the cloud result is renamed before the second build. These origins are compile-time strings only: no connection/deployment is made to them.

Outputs are local: `evidence/rebuild/steps.json`, individual logs, `release/backend.tgz`, `release/gongrang-integrated-v2.tgz`, `evidence/packaging/candidate.json`, the complete runtime manifest, and a newly re-extracted `candidate-<sha-prefix>/`. Run only on trusted, verified source. `package-release.py` now only packages existing outputs; it no longer mutates its own packer or reads unpublished workspace lineage/maintenance inputs. Rebuilds require another clean extraction; staging is immutable.

The maintenance input is delivered as existing `deploy/` files plus the added exact `BACKUP-RESTORE-REHEARSAL.md`, with accepted-runtime SHA provenance in PACKAGING-INPUTS.json. The integrated packer uses an explicit 19-path SHA-verified allowlist, never a recursive deploy scan. `deploy/provision-staging.sh` is the frozen approval-gated SEC01 tool already in the accepted runtime, not the earlier automatic provisioner. Neither it nor any operational tool is executed by this build.

All product source, lockfiles, accepted maintenance/HMAC/security/backup tool bytes are unchanged. The only revised pre-existing files are the two top-level packaging scripts. Frontend CommonJS/V2UICard generated-chunk variability is a known prior limitation: successful relocated builds are not a claim of byte-for-byte or complete semantic reproducibility. The original accepted runtime remains pinned to `01342ed2495ac9705651b5826ae9f6ab85c615cc5961abff9f5ebcc84e515170`; a new build is not a replacement approval. No creator-v3 patch, production Linux validation, DB/restore acceptance, real provider/data authorization or production readiness is included.
