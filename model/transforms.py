"""
Custom sklearn-compatible transformers for the diabetes prediction pipeline.

Kept in a shared module (model/transforms.py) so they are importable during
both model training AND Flask serving — a requirement for pickle serialisation.
"""

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.impute import KNNImputer

# Columns that can contain biologically-impossible zero values
_IMPUTE_COLS = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]


class ZeroToNaNImputer(BaseEstimator, TransformerMixin):
    """
    Replace biologically-impossible zeros in clinical columns with
    KNN-imputed values (better than simple median replacement).
    Fitted on training data only to prevent data leakage.
    """

    def __init__(self, n_neighbors: int = 5):
        self.n_neighbors = n_neighbors

    def fit(self, X, y=None):
        X_df = self._to_df(X).copy()
        for col in _IMPUTE_COLS:
            if col in X_df.columns:
                X_df[col] = X_df[col].replace(0, np.nan)
        self._knn = KNNImputer(n_neighbors=self.n_neighbors)
        self._knn.fit(X_df)
        self._columns = list(X_df.columns)
        return self

    def transform(self, X):
        X_df = self._to_df(X).copy()
        for col in _IMPUTE_COLS:
            if col in X_df.columns:
                X_df[col] = X_df[col].replace(0, np.nan)
        imputed = self._knn.transform(X_df)
        return pd.DataFrame(imputed, columns=self._columns, index=X_df.index)

    @staticmethod
    def _to_df(X):
        return X if isinstance(X, pd.DataFrame) else pd.DataFrame(X)


class FeatureEngineer(BaseEstimator, TransformerMixin):
    """
    Add domain-specific interaction and ratio features that give the model
    richer signal to separate diabetic from non-diabetic patients.

    New features (6 total):
        GlucoseBMI      — glucose × BMI interaction
        GlucoseAge      — glucose × age interaction
        BMIAge          — BMI × age interaction
        InsulinGlucose  — insulin-to-glucose ratio
        GlucosePerAge   — glucose adjusted for age
        PedigreeAge     — pedigree function × age
    """

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        df = X.copy() if isinstance(X, pd.DataFrame) else pd.DataFrame(X)
        df["GlucoseBMI"]     = df["Glucose"] * df["BMI"]
        df["GlucoseAge"]     = df["Glucose"] * df["Age"]
        df["BMIAge"]         = df["BMI"] * df["Age"]
        df["InsulinGlucose"] = df["Insulin"] / (df["Glucose"] + 1)
        df["GlucosePerAge"]  = df["Glucose"] / (df["Age"] + 1)
        df["PedigreeAge"]    = df["DiabetesPedigreeFunction"] * df["Age"]
        return df
