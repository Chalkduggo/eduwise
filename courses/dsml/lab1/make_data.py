"""Synthetic StreamBox subscribers: 12 monthly snapshots, one row per subscriber per month.
Features are measured AS OF the snapshot date; the label is 'cancels in the next 30 days'."""
import numpy as np
import pandas as pd

def make_data(n_per_month=50_000, months=12, seed=7):
    rng = np.random.default_rng(seed)
    frames = []
    for m in range(1, months + 1):
        n = n_per_month
        tenure = rng.integers(1, 61, n)
        watch = rng.gamma(2.0, 6.0, n)                       # hours watched in last 14 days
        days_since = np.minimum(rng.exponential(5.0, n), 60).round()
        plan = rng.choice(["basic", "standard", "premium"], n, p=[0.5, 0.35, 0.15])
        pay_fail = rng.poisson(0.15, n)
        tickets = rng.poisson(0.2, n)
        devices = rng.integers(1, 5, n)
        price_up = np.full(n, 1 if m >= 9 else 0)              # price rise from month 9
        logit = (-2.6 + 0.07 * days_since - 0.06 * watch - 0.025 * tenure
                 + 0.8 * pay_fail + 0.4 * tickets + 0.35 * price_up
                 + np.where(plan == "basic", 0.3, 0) - np.where(plan == "premium", 0.3, 0)
                 + 1.8 * (days_since > 14) * (tenure < 12)    # a non-linear pattern trees can find
                 + 1.2 * (pay_fail > 0) * (plan == "basic")
                 - 0.15 * devices)
        p = 1 / (1 + np.exp(-logit))
        churn = (rng.random(n) < p).astype(int)
        frames.append(pd.DataFrame({
            "snapshot_month": m, "tenure_months": tenure, "watch_hours_14d": watch.round(1),
            "days_since_last_watch": days_since, "plan": plan, "payment_failures_90d": pay_fail,
            "support_tickets_30d": tickets, "devices": devices, "price_increase": price_up,
            "churn_30d": churn}))
    return pd.concat(frames, ignore_index=True)

FEATURES = ["tenure_months", "watch_hours_14d", "days_since_last_watch", "plan",
            "payment_failures_90d", "support_tickets_30d", "devices", "price_increase"]

def precision_at(y, score, share=0.025):
    """Precision in the top `share` of subscribers ranked by score (the offer budget)."""
    k = int(len(y) * share)
    top = np.argsort(-np.asarray(score))[:k]
    return np.asarray(y)[top].mean()
