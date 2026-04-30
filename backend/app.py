"""
Diabetes Treatment Recommender — Flask REST API
Exposes:
  POST /predict  — runs ML model and returns risk + recommendations
  GET  /health   — server heartbeat
"""

import os
import sys
import pickle
import logging
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS

# Make model/transforms.py importable — required for pickle to deserialise
# the custom ZeroToNaNImputer and FeatureEngineer transformers in the pipeline.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "model"))
import transforms  # noqa: F401, E402 — side-effect import for pickle

# ------------------------------------------------------------------
# App setup
# ------------------------------------------------------------------
app = Flask(__name__)
CORS(app)  # allow React dev server (localhost:5173) to call the API

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ------------------------------------------------------------------
# Load trained model (loaded once at startup)
# ------------------------------------------------------------------
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "model", "model.pkl")

try:
    with open(MODEL_PATH, "rb") as f:
        _artifact = pickle.load(f)
    # Support both old format (bare pipeline) and new format (dict with threshold)
    if isinstance(_artifact, dict):
        model     = _artifact["pipeline"]
        threshold = _artifact.get("threshold", 0.5)
    else:
        model     = _artifact
        threshold = 0.5
    logger.info("Model loaded (threshold=%.2f) from %s", threshold, MODEL_PATH)
except FileNotFoundError:
    model     = None
    threshold = 0.5
    logger.error(
        "model.pkl not found at %s — run model/train.py first.", MODEL_PATH
    )

# ------------------------------------------------------------------
# Treatment recommendations shown to high-risk patients
# ------------------------------------------------------------------
HIGH_RISK_RECOMMENDATIONS = [
    "Reduce sugar and refined carbohydrate intake",
    "Maintain a healthy BMI through diet and exercise",
    "Exercise for at least 30 minutes every day",
    "Follow a balanced diet rich in vegetables and whole grains",
    "Monitor blood glucose levels regularly",
    "Limit alcohol consumption and avoid smoking",
    "Consult a healthcare professional for a personalised plan",
]

LOW_RISK_RECOMMENDATIONS = [
    "Maintain current healthy lifestyle habits",
    "Continue regular physical activity",
    "Keep up a balanced and nutritious diet",
    "Schedule annual health check-ups",
]

# Feature order must match training script
FEATURE_ORDER = [
    "pregnancies",
    "glucose",
    "blood_pressure",
    "skin_thickness",
    "insulin",
    "bmi",
    "diabetes_pedigree_function",
    "age",
]

# ------------------------------------------------------------------
# Input validation helpers
# ------------------------------------------------------------------
FIELD_RANGES = {
    "pregnancies":               (0, 20),
    "glucose":                   (0, 300),
    "blood_pressure":            (0, 200),
    "skin_thickness":            (0, 100),
    "insulin":                   (0, 900),
    "bmi":                       (0, 70),
    "diabetes_pedigree_function":(0, 3),
    "age":                       (1, 120),
}

def validate_input(data: dict):
    """Return (errors list) after checking all required fields."""
    errors = []
    for field, (lo, hi) in FIELD_RANGES.items():
        if field not in data:
            errors.append(f"Missing field: {field}")
            continue
        try:
            value = float(data[field])
        except (ValueError, TypeError):
            errors.append(f"Field '{field}' must be a number.")
            continue
        if not (lo <= value <= hi):
            errors.append(
                f"Field '{field}' value {value} is out of range [{lo}, {hi}]."
            )
    return errors

# ------------------------------------------------------------------
# Routes
# ------------------------------------------------------------------
@app.route("/health", methods=["GET"])
def health():
    """Simple liveness check."""
    return jsonify({"status": "ok", "model_loaded": model is not None,
                    "threshold": threshold}), 200


@app.route("/predict", methods=["POST"])
def predict():
    """
    Accepts JSON with patient features, returns risk level + recommendations.

    Expected JSON body:
    {
        "pregnancies": 2,
        "glucose": 120,
        "blood_pressure": 70,
        "skin_thickness": 20,
        "insulin": 80,
        "bmi": 28.5,
        "diabetes_pedigree_function": 0.35,
        "age": 33
    }
    """
    if model is None:
        return jsonify({"error": "Model not loaded. Run model/train.py first."}), 503

    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be valid JSON."}), 400

    errors = validate_input(data)
    if errors:
        return jsonify({"error": "Validation failed.", "details": errors}), 422

    # Build feature DataFrame in correct column order (matches training)
    TRAINING_COLUMNS = [
        "Pregnancies", "Glucose", "BloodPressure", "SkinThickness",
        "Insulin", "BMI", "DiabetesPedigreeFunction", "Age",
    ]
    features = pd.DataFrame(
        [[float(data[f]) for f in FEATURE_ORDER]],
        columns=TRAINING_COLUMNS,
    )

    try:
        probability = model.predict_proba(features)[0]
        diabetes_proba = float(probability[1])
        prediction = 1 if diabetes_proba >= threshold else 0
    except Exception as exc:
        logger.exception("Prediction error")
        return jsonify({"error": "Prediction failed.", "details": str(exc)}), 500

    risk = "High" if prediction == 1 else "Low"
    confidence = round(diabetes_proba * 100 if prediction == 1 else (1 - diabetes_proba) * 100, 2)
    recommendations = (
        HIGH_RISK_RECOMMENDATIONS if risk == "High" else LOW_RISK_RECOMMENDATIONS
    )

    logger.info("Prediction: %s (confidence %.2f%%)", risk, confidence)

    return jsonify(
        {
            "risk": risk,
            "confidence": confidence,
            "recommendations": recommendations,
        }
    ), 200


# ------------------------------------------------------------------
# Entry point
# ------------------------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
