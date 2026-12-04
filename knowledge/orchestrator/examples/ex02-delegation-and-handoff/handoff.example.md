## Hand-off: indexeddb-expert → orchestrator
Status: done
Changed files: public/js/db.js, tests/db-migration.spec.mjs
Decisions made: index stores faces.length as `faceCount` (an index cannot compute a value, so the field is written on save); STEPS[2] only runs for oldVersion < 2.
Needs from others: frontend-engineer: write `faceCount` when saving a photo; qa-test-engineer: add the v1 → v2 upgrade to the persistence suite
Risks / open questions: photos saved by v1 have no faceCount until the upgrade backfills them with a cursor in the same versionchange transaction.
How to verify: npx playwright test tests/db-migration.spec.mjs
