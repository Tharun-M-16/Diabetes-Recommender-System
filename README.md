# Diabetes Treatment Recommender System

An end-to-end AI-powered healthcare web application that predicts diabetes risk from patient health data and provides personalised treatment recommendations.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Python 3 + Flask REST API |
| ML Model | Scikit-learn RandomForestClassifier |
| Dataset | Pima Indians Diabetes Dataset |
| Communication | Axios + JSON |

---

## Project Structure

```
diabetes-recommender/
├── data/
│   └── diabetes.csv            # Pima Indians Diabetes Dataset
├── model/
│   ├── train.py                # Model training script
│   └── model.pkl               # Trained model (generated)
├── backend/
│   ├── app.py                  # Flask REST API
│   └── requirements.txt        # Python dependencies
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── PredictionForm.jsx
        │   ├── ResultCard.jsx
        │   └── RecommendationCard.jsx
        ├── pages/
        │   ├── HomePage.jsx
        │   ├── PredictionPage.jsx
        │   └── ResultsPage.jsx
        ├── services/
        │   └── api.js
        └── styles/
            └── index.css
```

---

## Quick Start

### 1. Train the ML Model

```bash
# Create and activate a Python virtual environment
cd diabetes-recommender
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS / Linux

# Install Python dependencies
pip install -r backend/requirements.txt

# Train and save the model
python model/train.py
```

### 2. Start the Flask Backend

```bash
# With venv active
python backend/app.py
# API runs at http://localhost:5000
```

### 3. Start the React Frontend

Open a **new terminal**:

```bash
cd diabetes-recommender/frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

---

## API Reference

### `GET /health`
Returns server status.

**Response:**
```json
{ "status": "ok", "model_loaded": true }
```

### `POST /predict`
Accepts patient health parameters and returns diabetes risk prediction.

**Request Body:**
```json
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
```

**Response:**
```json
{
  "risk": "High",
  "confidence": 82.50,
  "recommendations": [
    "Reduce sugar and refined carbohydrate intake",
    "Maintain a healthy BMI through diet and exercise",
    ...
  ]
}
```

---

## ML Model Details

- **Algorithm:** RandomForestClassifier (200 trees, max_depth=10)
- **Pipeline:** StandardScaler → RandomForestClassifier
- **Preprocessing:** Zero-values in biologically-impossible columns replaced with column medians
- **Train/Test Split:** 80% / 20% stratified
- **Expected Accuracy:** ~79–82%

---

## Features

- Modern healthcare dashboard UI with Tailwind CSS
- Real-time form validation with field-level error messages
- Loading indicator during prediction
- Risk badge (green = Low, red = High) with confidence bar
- Numbered treatment recommendations
- Patient data summary on results page
- Responsive design (mobile + desktop)
