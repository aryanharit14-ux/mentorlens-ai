"""Generate model pairs offline only on explicit request."""

import argparse
import hashlib
import json
import os
import time
from pathlib import Path
from uuid import uuid4

import httpx

from main import PROMPTS, Hint, generate


def run():
    parser = argparse.ArgumentParser()
    parser.add_argument("--generate", action="store_true")
    parser.add_argument(
        "--split", choices=["development", "holdout", "all"], default="development"
    )
    parser.add_argument("--output", type=Path, default=Path("pairs.generated.json"))
    args = parser.parse_args()
    cases = (
        Path(__file__).resolve().parents[1] / "frontend/app/cases.json"
    ).read_bytes()
    tasks = [p for p in json.loads(cases) if args.split in ("all", p["split"])]
    calls = len(tasks) * len(PROMPTS)
    cost = int(os.getenv("MAX_REQUEST_MICRO_USD", "0"))
    print(
        calls,
        "requests. Estimated ceiling USD",
        calls * cost / 1e6 if cost > 0 else "unset. Configure MAX_REQUEST_MICRO_USD.",
    )
    if not args.generate:
        return
    if cost <= 0 or calls * cost > int(os.environ["BENCHMARK_BUDGET_MICRO_USD"]):
        raise SystemExit("Check benchmark budget")
    model = os.environ["TUTOR_MODEL"]
    input_rate = float(os.environ["INPUT_USD_PER_MILLION"])
    output_rate = float(os.environ["OUTPUT_USD_PER_MILLION"])
    result = {
        "version": str(uuid4()),
        "model": model,
        "split": args.split,
        "sha256": hashlib.sha256(cases).hexdigest(),
        "prompts": PROMPTS,
        "date": os.environ["PRICING_DATE"],
        "rows": [],
        "errors": [],
    }
    with args.output.open("x") as file, httpx.Client(timeout=12) as client:
        for p in tasks:
            pair = {"id": p["id"], "hints": [], "latency": [], "cost": [], "tokens": []}
            for strategy in PROMPTS:
                item = Hint(
                    request_id=uuid4(),
                    task=p["task"],
                    example=json.dumps(p["tests"][0]),
                    code=p["code"],
                    level=2,
                )
                start = time.monotonic()
                try:
                    text, usage = generate(client, item, strategy)
                    pair["latency"].append(round((time.monotonic() - start) * 1000))
                    pair["cost"].append(
                        (
                            usage["prompt_tokens"] * input_rate
                            + usage["completion_tokens"] * output_rate
                        )
                        / 1e6
                    )
                    pair["tokens"].append(usage)
                    pair["hints"].append(text)
                except (
                    httpx.HTTPError,
                    KeyError,
                    ValueError,
                    TypeError,
                    AttributeError,
                    IndexError,
                ) as error:
                    result["errors"].append(
                        {
                            "id": p["id"],
                            "strategy": strategy,
                            "error": type(error).__name__,
                        }
                    )
                    break
            else:
                result["rows"].append(pair)
        json.dump(result, file, indent=2)


if __name__ == "__main__":
    run()
