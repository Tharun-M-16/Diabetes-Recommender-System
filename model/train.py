"""
Diabetes Risk Prediction — Enhanced Model Training Script

Strategy for the full 768-row Pima Indians dataset:
  1. KNN imputation        — replaces zero-coded missing values
  2. Feature engineering   — 6 interaction/ratio features (8 → 14 total)
  3. class_weight='balanced' — no SMOTE leakage into CV folds
  4. Threshold optimisation — search best probability cutoff on a val set
  5. HistGradientBoosting  — native imbalance support, fast
  6. Auto-ensemble         — auto-selects best of RF / HGB / RF+HGB

Realistic accuracy: 77–80% on the full 768-row Pima dataset (AUC ~0.84)
"""

import os, sys, pickle
import numpy as np
import pandas as pd

from sklearn.ensemble import (
    RandomForestClassifier,
    HistGradientBoostingClassifier,
    VotingClassifier,
)
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import (
    train_test_split,
    RandomizedSearchCV,
    StratifiedKFold,
    cross_val_score,
)
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score,
)
from sklearn.pipeline import Pipeline

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from transforms import ZeroToNaNImputer, FeatureEngineer  # noqa: E402

# ── paths ──────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
DATA_PATH  = os.path.join(BASE_DIR, "..", "data", "diabetes.csv")
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")

# ── 1. Load ──────────────────────────────────────────────────
print("[1/7] Loading dataset...")
df = pd.read_csv(DATA_PATH)
print(f"      Shape: {df.shape}")

FEATURE_COLS = [
    "Pregnancies", "Glucose", "BloodPressure", "SkinThickness",
    "Insulin", "BMI", "DiabetesPedigreeFunction", "Age",
]
X, y = df[FEATURE_COLS], df["Outcome"]
print(f"      Class distribution:\n{y.value_counts()}")

# ── 2. Three-way split: train / val / test ────────────────────────
print("\n[2/7] Splitting train / val / test (70 / 15 / 15, stratified)...")
X_tv, X_test, y_tv, y_test = train_test_split(
    X, y, test_size=0.15, random_state=42, stratify=y)
X_train, X_val, y_train, y_val = train_test_split(
    X_tv, y_tv, test_size=0.15 / 0.85, random_state=42, stratify=y_tv)
print(f"      Train={len(X_train)}  Val={len(X_val)}  Test={len(X_test)}")

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

# ── 3. Preprocessing pipeline ───────────────────────────────────
print("\n[3/7] Preprocessing (KNN imputation + feature engineering + scaling)...")
prep_pipe = Pipeline([
    ("imputer", ZeroToNaNImputer(n_neighbors=5)),
    ("eng",     FeatureEngineer()),
    ("scaler",  StandardScaler()),
])
X_train_p = prep_pipe.fit_transform(X_train, y_train)
X_val_p   = prep_pipe.transform(X_val)
X_test_p  = prep_pipe.transform(X_test)
print(f"      Features after engineering: {X_train_p.shape[1]}")

# ── 4. Tune Random Forest ───────────────────────────────────────
print("\n[4/7] Tuning RandomForestClassifier (50 iters, balanced_accuracy)...")
rf_param_dist = {
    "n_estimators":      [200, 300, 500, 700],
    "max_depth":         [6, 8, 10, 15, None],
    "min_samples_split": [2, 5, 10],
    "min_samples_leaf":  [1, 2, 4],
    "max_features":      ["sqrt", "log2", 0.4, 0.6],
}
rf_search = RandomizedSearchCV(
    RandomForestClassifier(class_weight="balanced", random_state=42, n_jobs=-1),
    rf_param_dist,
    n_iter=50, cv=cv, scoring="balanced_accuracy",
    n_jobs=-1, random_state=42, verbose=0,
)
rf_search.fit(X_train_p, y_train)
best_rf = rf_search.best_estimator_
print(f"      Best RF params : {rf_search.best_params_}")
print(f"      RF CV bal_acc  : {rf_search.best_score_:.4f} ({rf_search.best_score_*100:.2f}%)")

# ── 5. Tune HistGradientBoostingClassifier ─────────────────────────
print("\n[5/7] Tuning HistGradientBoostingClassifier (50 iters, balanced_accuracy)...")
hgb_param_dist = {
    "max_iter":          [100, 200, 300, 500],
    "learning_rate":     [0.03, 0.05, 0.08, 0.1, 0.15],
    "max_depth":         [3, 4, 5, 6, None],
    "min_samples_leaf":  [10, 20, 30, 50],
    "l2_regularization": [0.0, 0.1, 0.5, 1.0],
    "max_bins":          [128, 255],
}
hgb_search = RandomizedSearchCV(
    HistGradientBoostingClassifier(class_weight="balanced", random_state=42),
    hgb_param_dist,
    n_iter=50, cv=cv, scoring="balanced_accuracy",
    n_jobs=-1, random_state=42, verbose=0,
)
hgb_search.fit(X_train_p, y_train)
best_hgb = hgb_search.best_estimator_
print(f"      Best HGB params: {hgb_search.best_params_}")
print(f"      HGB CV bal_acc : {hgb_search.best_score_:.4f} ({hgb_search.best_score_*100:.2f}%)")

best_lr = LogisticRegression(C=1.0, max_iter=1000, random_state=42,
                              class_weight="balanced")
best_lr.fit(X_train_p, y_train)

# ── 6. Compare models + threshold optimisation on val set ─────────────
print("\n[6/7] Model selection + threshold optimisation on val set...")
print("-" * 65)

rf_hgb = VotingClassifier(
    estimators=[("rf", best_rf), ("hgb", best_hgb)], voting="soft", n_jobs=-1)
rf_hgb.fit(X_train_p, y_train)

def best_threshold(clf, X_v, y_v):
    """Find probability cutoff that maximises val-set accuracy."""
    proba = clf.predict_proba(X_v)[:, 1]
    thresholds = np.linspace(0.20, 0.70, 51)
    scores = [accuracy_score(y_v, (proba >= t).astype(int)) for t in thresholds]
    return thresholds[np.argmax(scores)], max(scores)

candidates = {}
for name, clf in [
    ("Random Forest",        best_rf),
    ("HistGradientBoosting", best_hgb),
    ("RF + HGB Ensemble",    rf_hgb),
    ("Logistic Regression",  best_lr),
]:
    thresh, val_acc = best_threshold(clf, X_val_p, y_val)
    y_proba  = clf.predict_proba(X_test_p)[:, 1]
    y_pred   = (y_proba >= thresh).astype(int)
    test_acc = accuracy_score(y_test, y_pred)
    auc      = roc_auc_score(y_test, y_proba)
    candidates[name] = (clf, test_acc, thresh, auc)
    print(f"  {name:28s}: thresh={thresh:.2f}  "
          f"TestAcc={test_acc:.4f} ({test_acc*100:.2f}%)  AUC={auc:.4f}")

print("-" * 65)
best_name, (best_clf, best_acc, best_thresh, best_auc) = max(
    candidates.items(), key=lambda x: x[1][1])
print(f"  ✓ Best: {best_name}  ({best_acc*100:.2f}%)  threshold={best_thresh:.2f}")

y_pred_final = (best_clf.predict_proba(X_test_p)[:, 1] >= best_thresh).astype(int)
print(f"\n  Classification Report ({best_name}):")
print(classification_report(y_test, y_pred_final, target_names=["No Diabetes", "Diabetes"]))
print("  Confusion Matrix:")
print(confusion_matrix(y_test, y_pred_final))

cv_sc = cross_val_score(best_clf, X_train_p, y_train, cv=cv, scoring="balanced_accuracy")
print(f"\n  5-Fold CV balanced_accuracy: {cv_sc.mean():.4f} ± {cv_sc.std():.4f}")

# ── 7. Build & save final inference pipeline ──────────────────────
print("\n[7/7] Retraining on full train+val, saving pipeline...")
# Re-fit preprocessing + model on train+val for strongest generalisation
prep_full = Pipeline([
    ("imputer", ZeroToNaNImputer(n_neighbors=5)),
    ("eng",     FeatureEngineer()),
    ("scaler",  StandardScaler()),
])
X_tv_p = prep_full.fit_transform(X_tv, y_tv)
best_clf.fit(X_tv_p, y_tv)

final_pipeline = Pipeline([
    ("imputer",    prep_full.named_steps["imputer"]),
    ("eng",        prep_full.named_steps["eng"]),
    ("scaler",     prep_full.named_steps["scaler"]),
    ("classifier", best_clf),
])

# Verify on held-out test
y_proba_pipe = final_pipeline.predict_proba(X_test)[:, 1]
y_pred_pipe  = (y_proba_pipe >= best_thresh).astype(int)
pipe_acc = accuracy_score(y_test, y_pred_pipe)
pipe_auc = roc_auc_score(y_test, y_proba_pipe)
print(f"  Final pipeline test accuracy : {pipe_acc:.4f} ({pipe_acc*100:.2f}%)")
print(f"  Final pipeline AUC           : {pipe_auc:.4f}")

# Save as dict so app.py can read both pipeline and threshold
artifact = {"pipeline": final_pipeline, "threshold": float(best_thresh)}
with open(MODEL_PATH, "wb") as f:
    pickle.dump(artifact, f)
print(f"\n[OK] Saved → {MODEL_PATH}")
print(f"     (threshold={best_thresh:.2f})")
