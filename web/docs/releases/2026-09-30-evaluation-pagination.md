# Load every recruitment evaluation

Released 30 September 2026 to https://interactsfsava.com and https://www.interactsfsava.com.

- Runtime commit: `131f26d16cc8f0645782492a6a4c8e1e1675205f`.
- Branch: `codex/evaluation-pagination-prod`, pushed to origin.
- Production deployment: `dpl_6jRVhCVJcMgDz1HMmpmC6PW2pJhB`, READY and promoted.
- Immutable URL: https://sava-pass-buamsbk0u-nexuswork.vercel.app.
- Rollback deployment: `dpl_H7nH9TgWjkVvo7B6rxDLHX381HS7`.

## Change

The forms page previously received only the first 1,000 evaluations, hiding older scores and producing incorrect personal unevaluated counts and incomplete Board averages. It now reads 500-row pages with the existing helper and authenticated client. Each page orders by immutable ID, and the collected rows retain their update-time display order. A failed page throws instead of rendering partial results.

Only `app/(dashboard)/board/interviuri/FormResponsesView.tsx` changes at runtime; the new isolated regression test is `tests/form-evaluation-pagination.test.ts`. No migration, evaluation rewrite, account creation, email send, or other database mutation was performed.

## Source isolation

The managed release worktree started from production commit `7e693048352edd86349854675d26d29fafba78c1`. The 689 published source files were checked against the original deployment's source manifest. Exact source bytes were recovered where line-ending conventions differed; Git confirmed no semantic baseline changes. Candidate source has 690 files: the corrected page plus the new test. All other files match production, allowing LF/CRLF differences. Unrelated changes in the main workspace were excluded.

## Verification

- All five isolated page tests passed: 1,097 evaluations with Cristian's 96 and Sabin's 22, private reviewer rows, later-page failure, exact page boundary, and empty evaluations.
- Full TypeScript and focused ESLint passed in the isolated release.
- The Vercel production build passed against existing production environment variables before promotion.
- A read-only service-role query using the pagination helper returned all 1,097 live evaluations; this was not a hosted authenticated Board render.
- The immutable candidate and promoted domain passed browser checks at 390px and 1440px: the Board forms route redirects an unauthenticated visitor to the correct login destination, the email field becomes interactive, and no page errors occurred.
- Both public domains resolve to the new deployment.
- The deployment error/fatal log query for 17:26–17:36 UTC returned no entries.

The configured dedicated test accounts do not exist in production. Authenticated Board counters in Cristian's and Sabin's own sessions remain to be checked after a full page reload. No production accounts were created for testing.
