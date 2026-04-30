# What We Built & What We Learned
## Diabetes Treatment Recommender — End-to-End ML Project

---

## Project Overview

We built a full-stack AI web application that:
1. Takes 8 patient health parameters as input
2. Runs them through a trained ML model
3. Predicts whether the patient is **High Risk** or **Low Risk** for diabetes
4. Returns personalised health recommendations
5. Is deployed live on the internet via AWS EC2 — accessible by anyone

**Live URL:** http://51.20.138.131 (when EC2 is running)

---

## Part 1 — Machine Learning Model

### What We Did
- Used the **Pima Indians Diabetes Dataset** (`diabetes.csv`) — 768 patient records with 8 features
- Trained a model to classify patients as diabetic (1) or not (0)

### What We Learned

**The 8 input features:**
| Feature | What it means |
|---------|---------------|
| Pregnancies | Number of times pregnant |
| Glucose | Plasma glucose concentration (2hr oral glucose test) |
| Blood Pressure | Diastolic blood pressure (mm Hg) |
| Skin Thickness | Triceps skinfold thickness (mm) |
| Insulin | 2-Hour serum insulin (mu U/ml) |
| BMI | Body mass index (weight/height²) |
| Diabetes Pedigree Function | Genetic likelihood score based on family history |
| Age | Age in years |

**ML Pipeline (`model/train.py`):**
1. **ZeroToNaNImputer** (custom transformer in `transforms.py`) — zeros in glucose/BMI/insulin are biologically impossible, so we replace them with NaN
2. **SimpleImputer** — fills the NaNs with median values
3. **StandardScaler** — normalises all features to same scale (mean=0, std=1)
4. **Ensemble model** — combines Random Forest + HistGradientBoosting using soft voting

**Results:**
- Accuracy: **76%**
- AUC (Area Under ROC Curve): **0.845** — meaning the model has 84.5% chance of correctly ranking a sick patient higher than a healthy one
- Decision threshold: **0.66** (tuned to reduce false negatives — better to flag more people for checkup)
- Saved as `model/model.pkl` — a pickle file containing the full pipeline

### Key ML Concepts Learned
- **Pipeline**: chains preprocessing + model into one object so you can't accidentally forget to scale at inference time
- **Custom transformers**: by extending `BaseEstimator + TransformerMixin`, you can plug your own logic into sklearn pipelines
- **Threshold tuning**: default threshold is 0.5, but for medical use we raised it to 0.66 to catch more at-risk patients
- **AUC vs Accuracy**: accuracy can be misleading on imbalanced data; AUC is more reliable

---

## Part 2 — Flask Backend API

### What We Did
Built a REST API in Python that loads the model and serves predictions over HTTP.

### File: `backend/app.py`

**How it works:**
```
Request (JSON) → validate input → build DataFrame → pipeline.predict_proba() → threshold → response (JSON)
```

**Two endpoints:**
- `GET /health` → returns `{"status": "ok", "model_loaded": true}` — used by Docker to check if the container is alive
- `POST /predict` → accepts 8 patient features → returns risk level + confidence + recommendations

**Key things learned:**
- **Flask**: lightweight Python web framework — `@app.route()` maps URLs to functions
- **CORS** (`flask-cors`): browsers block requests from different origins by default; CORS allows the React frontend (port 5173) to call the Flask backend (port 5000)
- **Gunicorn**: production-grade WSGI server — replaces Flask's built-in dev server for deployment
- **pickle**: Python's serialisation format — saves/loads the entire trained pipeline as a `.pkl` file
- **`sys.path.insert`**: needed so pickle can find the custom `transforms.py` classes when deserialising the model

---

## Part 3 — React Frontend

### What We Did
Built a modern single-page app (SPA) with React + Vite + Tailwind CSS.

### Pages & Components

```
App.jsx (router)
├── HomePage.jsx        — landing page with hero, How It Works, features
├── PredictionPage.jsx  — the assessment form
└── ResultsPage.jsx     — shows prediction results

Components:
├── Navbar.jsx          — navigation bar
├── PredictionForm.jsx  — 8-field health input form
├── ResultCard.jsx      — shows risk level + confidence ring
└── RecommendationCard.jsx — shows the health tips

Services:
└── api.js              — axios HTTP client to call Flask
```

**Design:**
- ChronoTask-inspired 3-column hero layout with sticky notes
- `dots-bg` radial gradient background
- Tailwind CSS utility classes for all styling
- Fully responsive

### Key things learned:
- **Vite**: modern build tool — faster than Create React App, hot module replacement for instant dev feedback
- **React Router**: `<Routes>` + `<Route>` for multi-page navigation without page reloads
- **Tailwind CSS**: utility-first CSS — write styles directly in JSX class names instead of separate CSS files
- **axios**: HTTP client for calling the backend API
- **Environment variables in Vite**: `import.meta.env.VITE_API_URL` — different values for dev vs production
- **Proxy**: Vite's dev server proxies `/predict` → `localhost:5000` so CORS isn't an issue during development

---

## Part 4 — Docker & Containerisation

### What We Did
Packaged the Flask API and React UI into Docker containers so they run identically anywhere.

### What is Docker?
Docker packages your app + all its dependencies into a **container** — a lightweight, isolated environment. The same container runs on your laptop, on EC2, or anywhere.

### Key files created:

**`backend/Dockerfile`:**
```dockerfile
FROM python:3.11-slim          # base image — minimal Python
COPY requirements.txt .        # copy dependencies list
RUN pip install -r requirements.txt   # install them
COPY app.py .                  # copy Flask app
COPY model/model.pkl ...       # copy trained model
CMD ["gunicorn", ...]          # start the server
```

**`frontend/Dockerfile` (multi-stage):**
```dockerfile
# Stage 1: Build
FROM node:18-alpine AS builder
RUN npm ci && npm run build    # produces /app/dist (static HTML/CSS/JS)

# Stage 2: Serve
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html  # serve the built files
COPY nginx.conf ...            # our custom nginx config
```

**Why multi-stage?** The Node.js build tools (~300MB) are not needed at runtime. The final image only contains nginx + the built static files (~20MB).

**`frontend/nginx.conf`:**
```nginx
location / { try_files... }          # serve React for all routes (SPA)
location /api/ { proxy_pass flask-api:5000/ }   # forward API calls to Flask
```

nginx acts as a **reverse proxy** — the browser only talks to port 80, and nginx internally forwards `/api/*` requests to Flask on port 5000. This eliminates CORS issues in production.

**`docker-compose.yml`:**
```yaml
services:
  flask-api:    # runs the ML API on port 5000
  react-ui:     # runs nginx + React on port 80
```
One command (`docker-compose up`) starts both containers on the same internal Docker network so they can find each other by name (`flask-api`, `react-ui`).

### Key concepts learned:
- **Image vs Container**: image = blueprint (like a class); container = running instance (like an object)
- **Layers**: each Dockerfile instruction creates a layer — Docker caches layers, so `COPY requirements.txt` + `RUN pip install` before `COPY app.py` means dependency installs are cached as long as requirements.txt doesn't change
- **Docker Hub**: free public registry to store and share images — like GitHub but for Docker images
- **Build context**: the `.` at the end of `docker build` — tells Docker which folder to include in the build
- **`--workers 1`**: with gunicorn, each worker loads a copy of the model into RAM — with 1GB RAM on t2.micro, we use 1 worker to avoid OOM errors

---

## Part 5 — AWS Deployment

### Architecture

```
Internet
    │
    ▼
EC2 t2.micro (Linux)
    │
    └── Docker network: diabetes-recommender-network
            │
            ├── react-ui container (port 80)
            │     nginx serves React HTML/CSS/JS
            │     nginx proxies /api/* → flask-api:5000
            │
            └── flask-api container (port 5000, internal)
                  gunicorn runs Flask app
                  model.pkl loaded in memory
```

### What We Used & Why

| Service | What it is | Why we used it | Cost |
|---------|-----------|----------------|------|
| EC2 t2.micro | Virtual machine (1 vCPU, 1GB RAM) | Runs our Docker containers | Free (750 hrs/month, 12 months) |
| Amazon Linux 2023 | Linux OS for EC2 | Lightweight, AWS-optimised | Free |
| Docker Hub | Container image registry | Stores our built images publicly | Free |
| Security Group | EC2 firewall | Controls which ports are open | Free |

### Steps we followed:
1. **Built images locally** — `docker build` from project root
2. **Tested locally** — `docker-compose up` → verified at localhost
3. **Pushed to Docker Hub** — `docker push tharun1616/...`
4. **Launched EC2** — t2.micro, Amazon Linux 2023, security group with ports 22/80/5000
5. **SSH into EC2** — using `.pem` key pair
6. **Installed Docker + docker-compose** on EC2
7. **Copied docker-compose.yml** to EC2 via `scp`
8. **Pulled images + started** — `docker-compose pull && docker-compose up -d`
9. **Verified** — `curl localhost:5000/health` → `{"status":"ok"}`
10. **Fixed auto-restart** — systemd service to restart flask-api on boot

### Key concepts learned:
- **Key pair (.pem)**: asymmetric cryptography — AWS holds the public key, you hold the private key; SSH uses them to authenticate without a password
- **Security Group**: EC2's firewall — you must explicitly open port 80 (HTTP) and port 5000 (Flask) or they're blocked by default
- **`icacls`**: Windows command to set file permissions on the .pem key (SSH refuses to use keys that are too permissive)
- **`scp`**: Secure Copy — transfers files over SSH
- **`-d` flag**: `docker-compose up -d` runs containers in the background (detached mode)
- **`docker logs`**: view stdout/stderr output from a running container
- **Systemd service**: the standard Linux way to run things on boot — more reliable than rc.local on modern Linux

---

## Part 6 — How Everything Connects

```
[User fills form in browser]
        │
        ▼
[React (PredictionForm.jsx) collects 8 values]
        │
        ▼
[api.js sends POST /api/predict with JSON body]
        │
        ▼
[nginx receives request on port 80]
[nginx sees /api/ prefix → proxies to flask-api:5000/predict]
        │
        ▼
[Flask (app.py) receives request]
[validates all 8 fields]
[builds pandas DataFrame]
[passes through sklearn Pipeline:
  1. ZeroToNaN → 2. Impute → 3. Scale → 4. Predict]
[compares probability to threshold 0.66]
[returns JSON: {risk, confidence, recommendations}]
        │
        ▼
[React (ResultsPage.jsx) displays:
  - Risk level (High/Low)
  - Confidence percentage ring
  - 4 personalised health recommendations
  - Raw submitted parameters]
```

---

## Summary of Technologies Learned

| Technology | Category | What it does in this project |
|-----------|----------|------------------------------|
| Python | Language | ML training + Flask API |
| scikit-learn | ML library | Pipeline, RandomForest, HistGradientBoosting |
| pandas / numpy | Data library | Data loading, feature engineering |
| Flask | Web framework | REST API server |
| Gunicorn | WSGI server | Production Python server |
| React 18 | UI framework | Single-page application |
| Vite | Build tool | Fast dev server + production bundler |
| Tailwind CSS | CSS framework | Utility-first styling |
| axios | HTTP client | API calls from React to Flask |
| Docker | Containerisation | Package app + dependencies |
| nginx | Web server | Serve static files + reverse proxy |
| docker-compose | Orchestration | Run multiple containers together |
| Docker Hub | Registry | Store and distribute Docker images |
| AWS EC2 | Cloud compute | Virtual machine to host the app |
| SSH / SCP | Protocols | Secure remote access + file transfer |
| systemd | Linux init | Auto-start services on boot |

---

## Total Cost: $0.00
All services used are within the AWS Free Tier (valid for 12 months from account creation).
