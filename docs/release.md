# Release and verification

[Public frontend](https://mentorlens-ai.vercel.app) · [API health](https://mentorlens-api.vercel.app/health) · [Test workflow](../.github/workflows/check.yml)

## Public behavior

The frontend uses the Next.js project rooted at `frontend/`. The FastAPI project uses `backend/`. Both track the same GitHub repository. The public guest experience works independently of the API.

The guided example is a recorded walkthrough. The library runs a MicroPython subset of Python in a fresh worker under a sandboxed frame. Runtime assets can be reused within a page. A run has a two-second worker deadline, a 2 MiB interpreter heap and a 12,000-character source limit. Browser resources outside the interpreter are separate. The test harness compares return values, ignores stdout and exposes public fixtures. Use it for practice only. It does not provide tamper-proof grading or full CPython compatibility.

Guest attempts and votes live in browser storage. Deleting practice history clears attempts only. Clearing site data removes local votes as well. The guided demo does not contribute to progress. Recommendations use the last three distinct exercises in the latest topic and count a problem as independently solved if any passing run used fewer than four hint levels. Answers after an explicit reveal count separately on that run.

## Enabling the optional services

1. Use separate Supabase projects for development and production. Apply [001](../database/001_attempts.sql), [002](../database/002_limits.sql) and [003](../database/003_reviews.sql) in order on a fresh database. The migrations expect Supabase's built-in auth schema and roles.
2. Enable the GitHub provider in Supabase. Register its callback URL with GitHub OAuth and allow the intended frontend's `/progress` redirect. Set the two public Supabase variables in [frontend/.env.example](../frontend/.env.example) and rebuild. Guest history remains separate.
3. For AI hints, set the server variables in [backend/.env.example](../backend/.env.example) using the host's environment settings. Keep the service role and model key server-side. Use a model that supports Chat Completions and the configured output limit. The frontend needs `NEXT_PUBLIC_API_URL` only when enabling AI hints. Set the exact allowed frontend origins, separated by commas without spaces.
4. Set the daily request count and a conservative per-request cost ceiling in millionths of a dollar. Every allowed request reserves that ceiling atomically, even on provider failure. Use provider-side limits too. The reservation system relies on your pricing assumptions. Requests without valid configuration fail closed.
5. Test sign-in, sign-out, separate accounts, duplicate review rejection and deletion using test accounts. Confirm opted-in code reaches the provider only when requesting a hint, then exercise the fallback with the provider disabled. Do not submit private data. The API does not persist source in the application database.
6. Use a preview before promoting changes. For rollback, restore the previous known-good frontend and API deployments in Vercel, then retest health and the guided exercise. Keep migrations compatible with both versions.

## Evaluation

The default dataset is **authored-v1**. Each of the 50 cases gets a guiding question and a line-specific diagnostic cue. The lab randomizes presentation order and reveals the strategy after scoring. Accuracy and guidance each range from zero to two. The report summarizes one reviewer's preferences, ties and reveal flags. The quick review is a separate sample.

The benchmark command defaults to a dry run. From an activated environment at the repository root, run `python backend/benchmark.py --split all` to see the planned request count. Twenty cases are marked development and thirty are reserved for comparison. Audit related bug families before using the split for a formal study.

To generate pairs, supply the provider settings, dated input and output rates, per-call ceiling and benchmark budget in the environment. The explicit `--generate` flag can incur charges. The script writes a fresh JSON file containing the case hash, run ID, model, prompts, usage, elapsed times, estimated costs and failures. Inspect it for quality and privacy before replacing `frontend/app/pairs.json` and rebuilding. The report counts complete pairs only. Incomplete cases remain unavailable. Costs from partial failures are excluded.

No live model benchmark, second-reviewer assessment or learner outcome study has been conducted. A future study should track abandoned sessions and compare subsequent unaided performance. Preference votes alone cannot establish learning gains.

## Test coverage

- Playwright checks keyboard and touch navigation, narrow screens, retry, syntax errors, timeouts, unavailable assets, persistence, deletion, recommendations, blind scoring and all 50 reference repairs.
- PGlite runs the migration checks with simulated Supabase identities. Those checks cover cross-account isolation, review uniqueness, quota exhaustion and duplicate reservations.
- FastAPI tests use simulated model responses, including a timeout and invalid output. They require no paid calls.
- To repeat the guest production checks from `frontend/`, use `TEST_URL=https://mentorlens-ai.vercel.app npm test`. The tests use temporary browser contexts and local guest data.
