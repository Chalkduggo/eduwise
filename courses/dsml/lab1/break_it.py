import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score, accuracy_score
from make_data import make_data, FEATURES, precision_at

df = make_data()
num = [c for c in FEATURES if c != "plan"]
df["plan_code"] = df.plan.map({"basic": 0, "standard": 1, "premium": 2})
feats = num + ["plan_code"]
train = df[df.snapshot_month <= 10]; valid = df[df.snapshot_month == 11]

# 1) The accuracy trap
m = HistGradientBoostingClassifier(max_iter=300, learning_rate=0.05, random_state=0).fit(train[feats], train.churn_30d)
s = m.predict_proba(valid[feats])[:, 1]
print(f"Always predict 'stays':  accuracy {accuracy_score(valid.churn_30d, np.zeros(len(valid))):.1%}   churners caught 0")
flag = s >= 0.5
print(f"Model, threshold 0.5:    accuracy {accuracy_score(valid.churn_30d, flag):.1%}   flagged {flag.sum():,} of {len(valid):,}  (budget {int(len(valid)*0.025):,})")
print(f"Model, top 2.5% by score: precision {precision_at(valid.churn_30d, s):.1%}")

# 2) Leakage: 'days since last watch' computed TODAY, not as of the snapshot.
#    People who cancelled stopped watching, so for them the number is ~30 days bigger.
rng = np.random.default_rng(1)
leak = df.days_since_last_watch + df.churn_30d * rng.integers(20, 40, len(df))
dl = df.assign(days_since_last_watch=leak)
tl, vl = dl[dl.snapshot_month <= 10], dl[dl.snapshot_month == 11]
ml = HistGradientBoostingClassifier(max_iter=300, learning_rate=0.05, random_state=0).fit(tl[feats], tl.churn_30d)
sl = ml.predict_proba(vl[feats])[:, 1]
print(f"\nLeaky feature, offline:   AUC {roc_auc_score(vl.churn_30d, sl):.3f}   P@2.5% {precision_at(vl.churn_30d, sl):.1%}   <- too good to be true")
# In production the score runs on the snapshot date, when the leaked gap does not exist yet
sp = ml.predict_proba(valid[feats])[:, 1]
print(f"Same model, production:   AUC {roc_auc_score(valid.churn_30d, sp):.3f}   P@2.5% {precision_at(valid.churn_30d, sp):.1%}")
