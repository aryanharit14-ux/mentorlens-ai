# MentorLens AI

Which hint helps a learner fix a bug without giving away the answer?

MentorLens AI is a planned Python debugging tutor and evaluation platform. Learners will work through failing examples, request progressively more specific hints and retry their code. Reviewers will compare two hints for the same bug before seeing which teaching strategy produced each one.

**Status** · Guided demo available. Run `cd frontend && npm ci && npm run dev` and open http://localhost:3000.

[Read the implementation plan](docs/implementation-plan.md) · [See the first exercise](docs/implementation-plan.md#first-exercise) · [Review the evaluation protocol](docs/implementation-plan.md#evaluation-protocol)

## First demo

A binary search gets stuck on a two-element list. Trace the interval, reveal one hint, fix the update and rerun the tests. Then compare two ways to explain the bug. Visitors will be able to try this flow without an account or an API key.

## Planned architecture

| Area | Tools |
| --- | --- |
| Practice workspace | Next.js, TypeScript, Monaco |
| API and data | FastAPI, Supabase Auth, PostgreSQL |
| Execution | External isolated Python runner |
| Evaluation | Versioned prompts, paired human reviews, Python reports |
| Delivery | GitHub Actions and Vercel |

The public benchmark will use original exercises. Private learner submissions stay out of the repository.
