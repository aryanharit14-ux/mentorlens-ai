# MentorLens AI implementation plan

**Release goal** · A visitor can practice debugging and inspect the evidence behind a teaching strategy. A signed-in learner can get a live hint, retry a problem and see a recommendation based on prior attempts.

Plan for eight weeks at roughly 2–3 hours per day. Treat the milestones as estimates. Ship the guest demo early and expand the exercise library as each case passes review.

## First exercise

Search for 7 in `[3, 7]`. With inclusive bounds, the initial state is `left=0, right=1, mid=0`. The buggy branch assigns `left = mid`. The next iteration starts in exactly the same state.

| Step | What the learner sees |
| --- | --- |
| Run | A bounded trace highlights the repeated interval. The expected index is 1. |
| Hint 1 | What must change about the search interval after each unsuccessful comparison? |
| Hint 2 | Trace the two remaining indices. Which one did you already rule out? |
| Hint 3 | Check the assignment to the lower bound when the midpoint value is too small. |
| Reveal solution | Advance to `mid + 1` because the midpoint cannot be the target. Record the reveal separately. |
| Retry | Check both endpoints, an absent target, a singleton and an empty list. |

The first prototype uses a labeled, prerecorded trace and a choice of edits. Only enable free-form execution once the isolated runner is connected. Keep the guided path available during outages.

## Milestones

### Week 1 — Guest walkthrough

- [x] Scaffold `frontend/` with Next.js, TypeScript and Tailwind. Add a home page and a direct link to `/practice/binary-search`.
- [ ] Define a typed exercise fixture with slug, topic, difficulty, starter code, examples, trace, hints and explanation. Implement the exercise above with reset and retry.
- [ ] Add a sample blind comparison with two authored hints. Label sample content and keep demo choices local.
- [ ] Add GitHub Actions for lint, type checking, build and a Playwright walkthrough. Deploy a Vercel preview.

**Pass when** a visitor can finish and reset the exercise by keyboard on desktop or by touch on mobile, with no account, paid requests or backend secrets.

### Week 2 — Practice workspace and execution

- [ ] Create `backend/` with FastAPI, request validation, a health endpoint and pytest. Add Monaco, a plain text fallback and a searchable library of five original problems.
- [ ] Connect a managed sandbox such as Judge0 through a server adapter. Require disabled networking and limits on runtime, memory, output and concurrent jobs. Never run submissions inside the API process.
- [ ] Return a job ID and poll for results with a deadline. Preserve edits on timeout. Show example failures separately from the final test summary.

**Pass when** correct, incorrect, invalid and nonterminating submissions produce distinct outcomes. A runner outage leaves the guided demo usable.

### Week 3 — Accounts and saved progress

- [ ] Add Supabase GitHub sign-in, versioned SQL migrations in `database/` and per-user access policies. Validate tokens in FastAPI and derive the owner from the session.
- [ ] Store outcomes and hint counts by default. Keep source transient and explain third-party processing before sending code. Provide history deletion.
- [ ] Separate guest events from real activity. Add idempotency keys so retries cannot inflate counts.

**Pass when** a learner can return to their history, a second account cannot read or change it, and deletion removes linked personal records.

### Week 4 — Live tutoring

- [ ] Start with one model and two versioned prompts. Compare a guiding question with a direct diagnostic hint. Send the same problem, submitted code, visible failure and hint level to each strategy.
- [ ] Generate only the requested hint during practice. Reserve paired generation for benchmark runs. Validate response structure and keep solution reveal explicit.
- [ ] Enforce per-user quotas, a global spending cap and request timeouts. Use authored hints on provider failure and label their origin.

**Pass when** live hints follow the selected level, duplicate requests avoid duplicate charges, and a simulated provider outage produces a usable fallback.

### Week 5 — Evaluation lab

- [ ] Write 20 verified cases under `benchmarks/`. Add a Python command to validate reference fixes and generate paired hints offline with a dry-run cost estimate.
- [ ] Build `/review` with randomized left/right order, a tie option and independent scoring. Keep identities server-side until submission.
- [ ] Build `/evaluation` with per-topic results, denominators, latency, cost and one inspected failure. Follow the protocol below.

**Pass when** a reviewer can score a pair only once and a report regenerated from saved reviews matches a hand-counted fixture.

### Week 6 — Progress and recommendations

- [ ] Show distinct problems attempted, solved without reveal and solved after hints. Display counts alongside rates.
- [ ] Start new learners with an easy exercise. After three distinct attempts in a topic, recommend a simpler unseen exercise if fewer than two of the last three were solved without reveal. Otherwise suggest the next difficulty. Explain each choice.
- [ ] Test new accounts, repeat submissions, missing topics and exhausted libraries.

**Pass when** the same history gives the same recommendation and demo events never affect learner statistics.

### Week 7 — Benchmark and reliability

- [ ] Expand to 50 original cases across arrays, strings, binary search, recursion and hash maps. Include one failing example and a verified repair per case.
- [ ] Run the frozen comparison, review failures and document limitations. Keep incomplete reviews visible in the report.
- [ ] Test account boundaries, quota exhaustion, malformed model responses, keyboard navigation, narrow screens and network failures. Keep paid API calls outside routine CI.

**Pass when** all reference repairs pass, each faulty version fails its intended test and the report distinguishes observed results from sample data.

### Week 8 — Public release

- [ ] Connect two Vercel projects to the same GitHub repository with roots `frontend/` and `backend/`. Use separate preview and production databases, OAuth callbacks and environment variables. Restrict API origins to approved frontends.
- [ ] Apply backward-compatible migrations before deployment. Check health, guest mode, sign-in, execution, hints, review and deletion on the deployed URLs. Rehearse rollback to the previous working deployment.
- [ ] Publish the live URL, screenshots, local setup, environment variable names, evaluation report and limitations in the README. Tag v1.0.0 only after the checks pass.

**Pass when** a fresh clone can run the guided demo from documented steps and a signed-out visitor can complete it on the production URL.

## API and storage contracts

| Planned operation | Responsibility |
| --- | --- |
| GET /problems and GET /problems/{slug} | Return published exercises and public examples |
| POST /runs and GET /runs/{id} | Submit bounded work and return the owner's result |
| POST /hints | Check ownership and quota, return one hint and its source |
| GET /reviews/next and POST /reviews | Assign a blinded pair and accept one score per reviewer and pair |
| GET /me/progress and DELETE /me/history | Summarize or remove the current learner's activity |
| GET /evaluations/{version} | Serve aggregate results for a frozen benchmark |

Use Postgres tables for problems, attempts, runs and hint events. Link attempts to the authenticated user and problem version. Keep benchmark cases, prompt versions, generated pairs and reviews separate from learner activity. Enforce unique reviewer/pair and owner/request keys. Exclude submitted code, access tokens and model inputs from logs.

## Evaluation protocol

1. Start with 20 development cases. Reserve 30 additional cases for the final comparison. Split by underlying bug family before tuning so near-duplicates stay together.
2. Freeze the case set, model version, generation settings and prompts. Generate one pair per case at the same hint level. Save run IDs, token counts, pricing date, latency and errors. Keep failures in the coverage report.
3. Show reviewers the buggy code, failing test and verified diagnosis. Score correctness and actionable guidance separately from 0 to 2, where 0 means absent or wrong, 1 partial and 2 complete. Flag any premature solution reveal. Record A, B or tie. Ask a second reviewer to score a subset and report disagreements.
4. Report wins, losses and ties per case by majority vote, counting split decisions as ties. Publish reviewed and missing counts, leakage rate, median latency and estimated cost per generated hint. Include a concrete failure and a proposed revision.
5. Track post-hint success separately as the share of hinted sessions solved within the next two runs before reveal. Count abandoned sessions in the denominator. This describes behavior and cannot establish learning gains on its own.

## After release

Evaluate personalization only after collecting enough consented activity to estimate performance reliably. Predict first-run success on a future problem from earlier attempts. Compare a topic baseline with logistic regression on a chronological holdout. Report calibration, sample sizes and failures before considering deployment. Keep the rule-based recommender if evidence is inconclusive.

Defer interview simulation, additional languages, complexity estimation and an admin console until the first release is stable.
