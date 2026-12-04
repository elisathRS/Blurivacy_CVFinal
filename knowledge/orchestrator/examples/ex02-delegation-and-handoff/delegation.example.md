Task: Add a v2 migration that creates a `byFaceCount` index on `photos`.        Owner skill: indexeddb-schema-and-migrations
Inputs: public/js/db.js; knowledge/indexeddb-expert/examples/ex01-open-upgrade-blocked (STEPS-per-version pattern); from the frontend-engineer hand-off: "Library filter 'photos with faces' needs a query by face count."
Allowed files: public/js/db.js, tests/db-migration.spec.mjs      Do not touch: public/js/app.js, public/cv-worker.js
Acceptance: v1 → v2 upgrade keeps every photo; a fresh install runs steps 1 and 2; DB_VERSION goes from 1 to 2, never down; onblocked shows the banner.        Return: a hand-off report (format in task-planning-and-integration)
