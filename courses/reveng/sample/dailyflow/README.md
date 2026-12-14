# dailyflow

Turns one day of order exports into a per-city revenue summary for the morning dashboard.

    dailyflow run --date 2026-11-25            # after `pip install -e .`
    python -m dailyflow run --date 2026-11-25  # without installing

Reads `data/orders_<date>.csv`, drops cancelled and tiny orders, converts USD to INR,
and writes one row per city to the `city_daily` table in `out/dailyflow.db`.
Settings can be changed with `DAILYFLOW_*` environment variables (see config.py).
