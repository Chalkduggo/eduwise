import time
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score
from make_data import make_data, FEATURES, precision_at

df = make_data()
print(f"Rows: {len(df):,}   churn rate: {df.churn_30d.mean():.1%}")

# 1) Split by TIME: learn from the past, validate on the next month, test on the last one
train = df[df.snapshot_month <= 10]; valid = df[df.snapshot_month == 11]; test = df[df.snapshot_month == 12]
Xtr, ytr = train[FEATURES], train.churn_30d
print(f"Train {len(train):,} · valid {len(valid):,} · test {len(test):,}")

# 2) Baseline: rank by days since last watch (no model at all)
base = precision_at(valid.churn_30d, valid.days_since_last_watch)
print(f"\nRandom list        P@2.5% = {valid.churn_30d.mean():.1%}")
print(f"Baseline rule      P@2.5% = {base:.1%}   AUC = {roc_auc_score(valid.churn_30d, valid.days_since_last_watch):.3f}")

num = [c for c in FEATURES if c != "plan"]
prep = ColumnTransformer([("num", StandardScaler(), num), ("cat", OneHotEncoder(), ["plan"])])
models = {
    "Logistic regr.": make_pipeline(prep, LogisticRegression(max_iter=1000)),
    "Boosted trees ": make_pipeline(ColumnTransformer([("num", "passthrough", num), ("cat", OneHotEncoder(), ["plan"])]),
                                     HistGradientBoostingClassifier(max_iter=300, learning_rate=0.05, random_state=0)),
}
for name, mdl in models.items():
    t = time.perf_counter(); mdl.fit(Xtr, ytr); secs = time.perf_counter() - t
    s_tr = mdl.predict_proba(Xtr)[:, 1]; s_va = mdl.predict_proba(valid[FEATURES])[:, 1]
    print(f"{name}     P@2.5% = {precision_at(valid.churn_30d, s_va):.1%}   AUC train {roc_auc_score(ytr, s_tr):.3f} / valid {roc_auc_score(valid.churn_30d, s_va):.3f}   ({secs:.1f} s)")

# 3) Open the test month ONCE, for the model you chose on validation
best = models["Boosted trees "]
s_te = best.predict_proba(test[FEATURES])[:, 1]
p = precision_at(test.churn_30d, s_te)
print(f"\nTEST (once)        P@2.5% = {p:.1%}   AUC = {roc_auc_score(test.churn_30d, s_te):.3f}   lift = {p / test.churn_30d.mean():.1f}x")
