# Deployment Guide — Diabetes Recommender on AWS Free Tier
> EC2 t2.micro · Docker · Flask · React · nginx · **$0.00**

---

## Overview

Everything runs on **one EC2 t2.micro** (750 hrs/month free for 12 months):

```
Browser → nginx :80 → React static files
                ↘ /api/* → Flask API :5000 → model.pkl (in-memory)
```

---

## Prerequisites (do on your laptop)

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- Free [Docker Hub](https://hub.docker.com/) account — note your **username**
- AWS account (free tier) — [aws.amazon.com](https://aws.amazon.com/)

---

## Part 1 — Build & Push Docker Images (Laptop)

Replace `YOUR_DOCKERHUB_USERNAME` everywhere below with your actual Docker Hub username.

### 1.1 — Update docker-compose.yml

Open `docker-compose.yml` and replace `YOUR_DOCKERHUB_USERNAME` on both `image:` lines:

```yaml
image: johndoe/diabetes-recommender-api:latest
image: johndoe/diabetes-recommender-ui:latest
```

### 1.2 — Log in to Docker Hub

```bash
docker login
# enter your Docker Hub username + password
```

### 1.3 — Build both images from the project root

```bash
cd C:\D_Drive\Diabetes_Predictor\diabetes-recommender

docker build -t YOUR_DOCKERHUB_USERNAME/diabetes-recommender-api:latest -f backend/Dockerfile .
docker build -t YOUR_DOCKERHUB_USERNAME/diabetes-recommender-ui:latest  -f frontend/Dockerfile .
```

### 1.4 — Test locally before pushing

```bash
docker-compose up --build
```

- React UI → http://localhost
- Flask API → http://localhost:5000/health

Press `Ctrl+C` to stop, then:

```bash
docker-compose down
```

### 1.5 — Push to Docker Hub

```bash
docker push YOUR_DOCKERHUB_USERNAME/diabetes-recommender-api:latest
docker push YOUR_DOCKERHUB_USERNAME/diabetes-recommender-ui:latest
```

Verify at: `https://hub.docker.com/u/YOUR_DOCKERHUB_USERNAME`

---

## Part 2 — Launch EC2 t2.micro

### 2.1 — Create EC2 instance

1. AWS Console → **EC2** → **Launch Instance**
2. Name: `diabetes-recommender`
3. AMI: **Amazon Linux 2023** (free tier eligible)
4. Instance type: **t2.micro** (free tier)
5. Key pair: Create new → name it `diabetes-recommender-key` → download `.pem` file
6. Security group — **Add these inbound rules**:

   | Type       | Protocol | Port | Source    |
   |------------|----------|------|-----------|
   | SSH        | TCP      | 22   | 0.0.0.0/0 |
   | HTTP       | TCP      | 80   | 0.0.0.0/0 |
   | Custom TCP | TCP      | 5000 | 0.0.0.0/0 |

7. Click **Launch Instance**

### 2.2 — Fix key pair permissions (Linux/Mac only)

```bash
chmod 400 diabetes-recommender-key.pem
```

On Windows (PowerShell), right-click the `.pem` file → Properties → Security → Advanced → remove all inherited permissions → add only your user account with Read.

### 2.3 — SSH into the instance

```bash
ssh -i diabetes-recommender-key.pem ec2-user@YOUR_EC2_PUBLIC_IP
```

### 2.4 — Install Docker & docker-compose on EC2

```bash
# Update system
sudo yum update -y

# Install Docker
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker

# Add ec2-user to docker group (avoid sudo on every docker command)
sudo usermod -aG docker $USER

# Log out and back in for the group change to take effect
exit
ssh -i diabetes-recommender-key.pem ec2-user@YOUR_EC2_PUBLIC_IP

# Install docker-compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify
docker --version
docker-compose --version
```

---

## Part 3 — Deploy the App on EC2

### 3.1 — Copy docker-compose.yml to EC2

Run this **on your laptop**:

```bash
scp -i diabetes-recommender-key.pem docker-compose.yml \
    ec2-user@YOUR_EC2_PUBLIC_IP:~/docker-compose.yml
```

On Windows PowerShell:

```powershell
scp -i diabetes-recommender-key.pem docker-compose.yml `
    ec2-user@YOUR_EC2_PUBLIC_IP:~/docker-compose.yml
```

### 3.2 — Pull images & start containers on EC2

SSH back into the instance, then:

```bash
# Pull latest images from Docker Hub
docker-compose pull

# Start both containers in the background
docker-compose up -d

# Check both are running
docker ps
# Expected: flask-api (healthy) + react-ui both Up

# Watch Flask startup logs (model loads in a few seconds)
docker-compose logs -f flask-api
# Press Ctrl+C when you see "Booting worker"
```

### 3.3 — Verify the deployment

```bash
# Health check
curl http://localhost:5000/health
# → {"model_loaded": true, "status": "ok", "threshold": 0.66}

# Test a prediction
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"pregnancies":2,"glucose":148,"blood_pressure":72,"skin_thickness":35,"insulin":0,"bmi":33.6,"diabetes_pedigree_function":0.627,"age":50}'
```

### 3.4 — Open the app in your browser

```
http://YOUR_EC2_PUBLIC_IP
```

You should see the Diabetes Recommender React UI. Submit the assessment form — results come back from the Flask model!

---

## Part 4 — Maintenance

### Update the app after a code change

On your laptop:

```bash
# Rebuild and push the changed image (e.g. after editing backend)
docker build -t YOUR_DOCKERHUB_USERNAME/diabetes-recommender-api:latest -f backend/Dockerfile .
docker push YOUR_DOCKERHUB_USERNAME/diabetes-recommender-api:latest

# On EC2:
docker-compose pull
docker-compose up -d
```

### Stop & start the EC2 instance (stay within free tier)

A **stopped** instance does NOT count against your 750 hr/month free tier.

```bash
# AWS Console → EC2 → Instances → Stop
# OR via CLI:
aws ec2 stop-instances --instance-ids YOUR_INSTANCE_ID

# Restart later:
aws ec2 start-instances --instance-ids YOUR_INSTANCE_ID
```

> **Note:** The public IP changes on restart unless you assign an Elastic IP (see below).

### Assign a Static Elastic IP (optional but recommended)

1. AWS Console → EC2 → **Elastic IPs** → **Allocate Elastic IP**
2. Select the new IP → **Actions** → **Associate** → choose your instance
3. Your EC2 now has a permanent IP

Elastic IPs are **free while associated with a running instance**.

### Set a $5 budget alert (recommended safety net)

AWS Console → Billing → Budgets → Create Budget → Cost Budget → $5/month → alert at $1.

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Cannot SSH | Key permissions / SG | `chmod 400 key.pem`; check port 22 in security group |
| Port 5000 not reachable | SG missing rule | Add inbound Custom TCP 5000 0.0.0.0/0 |
| `docker: permission denied` | Group not applied | `sudo usermod -aG docker $USER` then re-login |
| React shows blank page | API URL wrong | Check `frontend/.env.production` has `VITE_API_URL=/api`; rebuild image |
| `502 Bad Gateway` | Flask not running | `docker ps` to check; `docker-compose up -d` to restart |
| Model not found | `model.pkl` missing | Ensure `COPY model/model.pkl /app/model/model.pkl` is in backend/Dockerfile |
| EC2 out of memory | Very unlikely (sklearn pkl is small) | Restart: `docker-compose restart flask-api` |

---

## Architecture Summary

```
┌─────────────────────────────────── EC2 t2.micro ───────────────────────────┐
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Docker network: diabetes-recommender-network                        │  │
│  │                                                                      │  │
│  │  ┌─────────────────┐         ┌──────────────────────────────────┐   │  │
│  │  │  react-ui        │         │  flask-api                        │   │  │
│  │  │  nginx:alpine    │──/api/──▶│  python:3.11-slim + gunicorn     │   │  │
│  │  │  port 80 (pub)   │         │  port 5000 (internal)             │   │  │
│  │  │  serves dist/    │         │  loads model.pkl at startup       │   │  │
│  │  └─────────────────┘         └──────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Total estimated AWS cost: $0.00** (free tier for 12 months)
