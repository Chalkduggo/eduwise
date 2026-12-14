"""Lab 1 - analyse a simulated streaming A/B test: autoplay-preview-v2.
Needs: pip install numpy scipy      Run: python ab_lab.py
"""
import hashlib
import numpy as np
from scipy import stats

rng = np.random.default_rng(42)
EXPERIMENT = "autoplay-preview-v2"
N_USERS = 240_000


def bucket(user_id: str, salt: str = EXPERIMENT) -> int:
    """Deterministic 0..9999 bucket from user id + experiment salt."""
    h = hashlib.sha256(f"{salt}:{user_id}".encode()).hexdigest()
    return int(h[:8], 16) % 10_000


# 1. assignment: same user, same bucket, every time, on every device
users = [f"u{i:07d}" for i in range(N_USERS)]
variant = np.array([1 if bucket(u) >= 5_000 else 0 for u in users])  # 0=control 1=treatment
print("u0000042 bucket:", bucket("u0000042"), "and again:", bucket("u0000042"))

# 2. simulate behaviour: pre-period plays (for CUPED) and experiment-period plays
pre = rng.gamma(shape=0.55, scale=5.6, size=N_USERS)                 # plays/week before
noise = rng.gamma(shape=0.55, scale=5.6, size=N_USERS)
during = 0.6 * pre + 0.4 * noise                                     # correlated with pre
during = during * np.where(variant == 1, 1.018, 1.0)                 # true effect +1.8%
during = rng.poisson(during)                                         # whole plays

c, t = during[variant == 0], during[variant == 1]
print(f"\nusers  control={len(c):,}  treatment={len(t):,}")

# 3. sample ratio mismatch check (expect 50/50)
chi2, p_srm = stats.chisquare([len(c), len(t)])
print(f"SRM check: chi2={chi2:.2f}  p={p_srm:.3f}  -> {'OK' if p_srm > 0.001 else 'STOP: SRM'}")

# 4. plain comparison: difference in means, 95% CI, Welch t-test
diff = t.mean() - c.mean()
se = np.sqrt(t.var(ddof=1) / len(t) + c.var(ddof=1) / len(c))
lo, hi = diff - 1.96 * se, diff + 1.96 * se
p = stats.ttest_ind(t, c, equal_var=False).pvalue
print(f"\nmean plays/user  control={c.mean():.3f}  treatment={t.mean():.3f}")
print(f"lift {diff / c.mean():+.2%}  95% CI [{lo / c.mean():+.2%}, {hi / c.mean():+.2%}]  p={p:.4f}")

# 5. CUPED: remove the part of the metric explained by pre-period behaviour
theta = np.cov(during, pre)[0, 1] / pre.var(ddof=1)
adj = during - theta * (pre - pre.mean())
ca, ta = adj[variant == 0], adj[variant == 1]
se_a = np.sqrt(ta.var(ddof=1) / len(ta) + ca.var(ddof=1) / len(ca))
d_a = ta.mean() - ca.mean()
print(f"\nCUPED theta={theta:.3f}  variance cut {1 - (se_a / se) ** 2:.0%}")
print(f"lift {d_a / c.mean():+.2%}  95% CI [{(d_a - 1.96 * se_a) / c.mean():+.2%}, {(d_a + 1.96 * se_a) / c.mean():+.2%}]")

# 6. peeking: what if we had looked on 'day 3' with a fifth of the users?
idx = rng.choice(N_USERS, N_USERS // 5, replace=False)
pv = stats.ttest_ind(during[idx][variant[idx] == 1], during[idx][variant[idx] == 0], equal_var=False).pvalue
print(f"\nearly look with {len(idx):,} users: p={pv:.3f}  (one look; repeated looks inflate false positives)")
