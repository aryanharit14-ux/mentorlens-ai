# MentorLens AI

[Practice Python](https://mentorlens-ai.vercel.app) · [Browse 50 challenges](https://mentorlens-ai.vercel.app/library) · [Evaluate hints](https://mentorlens-ai.vercel.app/evaluation) · [Build checks](https://github.com/aryanharit14-ux/mentorlens-ai/actions)

**What makes a debugging hint useful?** Try fixing a binary search that never advances, then compare two ways of explaining the same mistake.

![The guided binary search exercise with a highlighted line of Python and a two-element search trace](docs/practice.png)

## Try it in two minutes

1. Open the [guided demo](https://mentorlens-ai.vercel.app/practice/binary-search). Run the example and watch the search repeat. Request a hint and change line 8.
2. Open [the editable version](https://mentorlens-ai.vercel.app/solve/find-seven). Fix the failing Python, run the tests and check [your progress](https://mentorlens-ai.vercel.app/progress).
3. In the [evaluation lab](https://mentorlens-ai.vercel.app/evaluation), score each hint for accuracy and guidance. Flag any answer that gives away the solution. Vote or choose a tie to reveal the teaching strategies.

**Public release** · Guests have the full exercise library, authored hints, browser-local progress, rule-based recommendations and personal reviews. The guided example uses a recorded trace. Free-form exercises execute in MicroPython. The public build has no cloud sign-in or paid model calls. [Supabase setup](docs/supabase.md) and [configuration and verification](docs/release.md) cover the optional integrations.

## Run locally

Use Node.js 24 and npm. No credentials are required for guest practice.

```sh
git clone https://github.com/aryanharit14-ux/mentorlens-ai.git
cd mentorlens-ai/frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The install script copies the editor and interpreter assets from the locked dependencies. To check the production build, stop the development server and run these commands from `frontend/`.

```sh
npx playwright install chromium --only-shell
npm run check
```

For the optional FastAPI service, run from the repository root with Python 3.13.

```sh
python3.13 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt pytest ruff
cd backend
python -m pytest -q
uvicorn main:app --reload
```

## Architecture

```mermaid
flowchart LR
  W[Next.js workspace] --> R[Sandboxed frame]
  R --> P[MicroPython worker]
  W --> L[Guest history in browser]
  W --> B[Blind review and personal reports]
  W -. Optional account .-> S[Supabase Auth and Postgres]
  W -. Opt-in hints .-> F[FastAPI]
  F --> S
  F --> M[Model provider]
```

| Component | Implementation |
| --- | --- |
| [Practice](frontend/app/solve) | TypeScript, Monaco, plain text fallback, timed WebAssembly runs |
| [Challenge corpus](frontend/app/cases.json) | Ten exercises per topic across arrays, strings, binary search, recursion and hash maps |
| [Evaluation](frontend/app/evaluation) | Randomized pairs, two independent ratings, reveal flags and tie-aware counts |
| [Progress](frontend/app/history.ts) | Distinct attempts, topic performance and explainable recommendations |
| [API](backend/main.py) | Supabase token validation, database-backed reservations, provider timeout and written fallback |
| [Database](database) | SQL migrations and per-account access policies |

## Evidence and limits

The browser suite checks each broken example and all tests for its reference fix. That verifies the exercise fixtures. It does not measure whether students learn faster. The [evaluation notes](docs/release.md#evaluation) explain the data needed to answer that question.

The [implementation plan](docs/implementation-plan.md) records the original milestones and any changes to the architecture.
