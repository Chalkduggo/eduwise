from collections import defaultdict
from pathlib import Path

from . import steps  # noqa: F401  importing this module registers the steps
from .io import read_orders, write_summary
from .registry import ordered_steps


def summarise(rows):
    totals = defaultdict(lambda: {"orders": 0, "amount_inr": 0.0})
    for r in rows:
        t = totals[r["city"]]
        t["orders"] += 1
        t["amount_inr"] += r["amount_inr"]
    return dict(sorted(totals.items()))


def run_pipeline(settings, run_date):
    path = Path(settings.data_dir) / f"orders_{run_date}.csv"
    rows = read_orders(path)
    chain = ordered_steps()
    read = skipped = 0
    kept = []
    for row in rows:
        read += 1
        for fn in chain:
            row = fn(row, settings)
            if row is None:
                skipped += 1
                break
        else:
            kept.append(row)
    summary = summarise(kept)
    write_summary(settings.db_path, run_date, summary)
    return {"read": read, "kept": len(kept), "skipped": skipped, "summary": summary}
