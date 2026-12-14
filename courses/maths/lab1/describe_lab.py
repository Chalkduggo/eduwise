"""Applied Maths Explorer · Lab 1 · Describe one episode's watch times.
Needs Python 3.8+ only (uses the standard library). If NumPy is installed it
also prints NumPy's versions so you can compare. Run:  python describe_lab.py
"""
import statistics as st
import random

EPISODE_MIN = 47
x = [4, 6, 9, 14, 21, 28, 33, 38, 41, 44, 45, 47, 52, 58, 610]

def pct_linear(values, p):
    """Percentile with linear interpolation (same as NumPy and Excel QUARTILE.INC)."""
    v = sorted(values)
    pos = (len(v) - 1) * p
    lo = int(pos)
    hi = min(lo + 1, len(v) - 1)
    return v[lo] + (v[hi] - v[lo]) * (pos - lo)

def describe(name, v):
    q1, q3 = pct_linear(v, 0.25), pct_linear(v, 0.75)
    print(f"\n== {name} ==")
    print(f"n={len(v)}  mean={st.mean(v):.1f}  median={st.median(v)}  sd={st.stdev(v):.1f}")
    print(f"Q1={q1}  Q3={q3}  IQR={q3 - q1}  P90={pct_linear(v, 0.9):.1f}")
    print(f"Tukey fences: {q1 - 1.5 * (q3 - q1):.2f} .. {q3 + 1.5 * (q3 - q1):.2f}")
    print("outside fences:", [a for a in v if a < q1 - 1.5 * (q3 - q1) or a > q3 + 1.5 * (q3 - q1)])
    m, s = st.mean(v), st.stdev(v)
    print("max |z| =", round(max(abs(a - m) / s for a in v), 2), " (largest possible for this n:", round((len(v) - 1) / len(v) ** 0.5, 2), ")")
    done = [1 if a >= 0.9 * EPISODE_MIN else 0 for a in v]
    print(f"completion (>= {0.9 * EPISODE_MIN:.1f} min) = {sum(done)}/{len(v)} = {sum(done) / len(v):.0%}")
    print(f"early exit (< 15 min)        = {sum(a < 15 for a in v)}/{len(v)}")

def histogram(v, width=10):
    print("histogram:")
    top = max(a for a in v if a <= 180)
    for lo in range(0, int(top) + width, width):
        n = sum(lo <= a < lo + width for a in v)
        print(f"  {lo:>3}-{lo + width:<3} {'#' * n}")
    big = [a for a in v if a > 180]
    if big:
        print(f"  >180   {'#' * len(big)}  {big}")

describe("All 15 sessions (as the dashboard sees them)", x)
histogram(x)

clean = [a for a in x if a <= 180]
describe("Clean: sessions over 180 min with no interaction excluded", clean)
histogram(clean)

print("\n== Masking: add a second bot (590 min) ==")
two = x + [590]
m, s = st.mean(two), st.stdev(two)
print(f"mean={m:.1f} sd={s:.1f}  z(610)={(610 - m) / s:.2f}  z(590)={(590 - m) / s:.2f}  -> |z|>3 flags nothing")
q1, q3 = pct_linear(two, .25), pct_linear(two, .75)
print(f"IQR upper fence={q3 + 1.5 * (q3 - q1):.2f}  -> catches both")

print("\n== Why sample size matters (random samples of the clean data's shape) ==")
random.seed(7)
for n in (5, 14, 100, 1000):
    means = [st.mean(random.choices(clean, k=n)) for _ in range(2000)]
    lo, hi = sorted(means)[50], sorted(means)[1949]
    print(f"n={n:>5}: 95% of sample means fall between {lo:.1f} and {hi:.1f} min")

try:
    import numpy as np
    a = np.array(x)
    print("\nNumPy check:", a.mean(), np.median(a), round(a.std(ddof=1), 1), np.percentile(a, [25, 75]))
except ImportError:
    print("\n(NumPy not installed: that is fine for this lab.)")
