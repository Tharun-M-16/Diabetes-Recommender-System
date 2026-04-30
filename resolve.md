# RESOLVE.md
## End-to-End Deployment and Troubleshooting Guide

This document is a practical, step-by-step playbook for deploying the Diabetes Recommender app (React frontend + Flask ML backend) to AWS EC2 with Docker, and resolving common errors quickly.

---

## 1) What You Are Deploying

Architecture:

- Browser -> EC2 public IP on port 80
- `react-ui` container (nginx) serves frontend
- nginx proxies `/api/*` to `flask-api:5000`
- `flask-api` container loads `model/model.pkl` and serves prediction API

Why this is good:

- Frontend and backend run in isolated containers
- One public port (80) for users
- Internal container networking for backend (`flask-api:5000`)
- Easy restart with `docker-compose up -d`

---

## 2) Prerequisites

On your local machine:

- Docker Desktop installed
- Docker Hub account
- Project available locally
- AWS account with EC2 access
- `.pem` key pair for SSH

In project:

- `backend/app.py`
- `model/model.pkl` (train first if missing)
- `frontend/nginx.conf`
- `docker-compose.yml`
- `backend/Dockerfile`, `frontend/Dockerfile`

---

## 3) Local Build and Validation (Before AWS)

Run from project root (`diabetes-recommender`):

```bash
# Build images
docker build -t <dockerhub_user>/diabetes-recommender-api:latest -f backend/Dockerfile .
docker build -t <dockerhub_user>/diabetes-recommender-ui:latest  -f frontend/Dockerfile .

# Start locally
docker-compose up --build
```

Validate:

- Frontend: `http://localhost`
- Backend health: `http://localhost:5000/health`
- Proxy health: `http://localhost/api/health`

Stop:

```bash
docker-compose down
```

Notes:

- In `frontend/.env.production`, keep `VITE_API_URL=/api`
- In `frontend/src/services/api.js`, base URL fallback should include `/api`

---

## 4) Push Images to Docker Hub

```bash
docker login
docker push <dockerhub_user>/diabetes-recommender-api:latest
docker push <dockerhub_user>/diabetes-recommender-ui:latest
```

Ensure `docker-compose.yml` image names match your Docker Hub username.

---

## 5) Create EC2 Instance (AWS)

Recommended:

- AMI: Amazon Linux 2023
- Type: `t2.micro` (Free Tier)
- Key pair: create/download `.pem`

Security group inbound rules:

- SSH TCP 22 from your IP (recommended) or `0.0.0.0/0`
- HTTP TCP 80 from `0.0.0.0/0`
- Optional direct API test TCP 5000 from `0.0.0.0/0`

---

## 6) Connect to EC2 and Install Docker

SSH from local machine:

```bash
ssh -i your-key.pem ec2-user@<EC2_PUBLIC_IP>
```

On EC2:

```bash
sudo yum update -y
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER
```

Log out and SSH back in for Docker group permission to apply.

Install docker-compose:

```bash
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
docker --version
docker-compose --version
```

---

## 7) Deploy on EC2

Copy compose file from local to EC2:

```bash
scp -i your-key.pem docker-compose.yml ec2-user@<EC2_PUBLIC_IP>:~/docker-compose.yml
```

On EC2:

```bash
cd ~
docker-compose pull
docker-compose up -d
docker-compose ps
```

Health checks on EC2:

```bash
curl -i http://localhost:5000/health
curl -i http://localhost/api/health
```

From your local machine:

```powershell
curl.exe -i http://<EC2_PUBLIC_IP>/api/health
```

Open app:

- `http://<EC2_PUBLIC_IP>`

---

## 8) Auto-Start Containers After Reboot (systemd)

Create service on EC2:

```bash
cd ~

sudo tee /etc/systemd/system/diabetes-compose.service > /dev/null << 'EOF'
[Unit]
Description=Diabetes Recommender Docker Compose Stack
Requires=docker.service
After=docker.service network-online.target

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/home/ec2-user
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable diabetes-compose.service
sudo systemctl start diabetes-compose.service
sudo systemctl status diabetes-compose.service
```

Expected status:

- `Active: active (exited)`
- Containers shown as `Running`

---

## 9) Free Tier Stop/Start Routine

When done using the app:

1. Stop EC2 instance in AWS Console.
2. Later, start EC2 instance.
3. Wait 1-2 minutes.
4. Get new public IP (unless Elastic IP attached).
5. Open `http://<NEW_PUBLIC_IP>`.

Quick verify after start:

```bash
ssh -i your-key.pem ec2-user@<NEW_PUBLIC_IP>
docker-compose ps
curl -i http://localhost/api/health
```

---

## 10) Troubleshooting Matrix (Error -> Meaning -> Commands)

### A) Browser says "Unable to connect to server"

Likely causes:

- Backend not running
- nginx not proxying
- Wrong/stale EC2 public IP
- Cached old frontend bundle

Commands:

```bash
# On EC2
docker-compose ps
curl -i http://localhost:5000/health
curl -i http://localhost/api/health
docker-compose logs --tail=200 flask-api
docker-compose logs --tail=200 react-ui
```

Fix:

```bash
docker-compose up -d
docker-compose restart react-ui flask-api
```

Browser side:

- Hard refresh `Ctrl+F5`
- Test in Incognito
- Confirm request URL is `/api/predict`

---

### B) External request hangs (`curl -v` connects but no response)

Meaning:

- Port 80 reachable, app stack not responding properly

Commands:

```bash
# Local
curl.exe -v --max-time 10 http://<EC2_PUBLIC_IP>/api/health

# EC2
curl -v --max-time 10 http://localhost/api/health
curl -v --max-time 10 http://localhost:5000/health
docker-compose logs --tail=200 react-ui
docker-compose logs --tail=200 flask-api
```

Fix:

```bash
sudo systemctl restart docker
docker-compose down
docker-compose up -d
```

---

### C) `502 Bad Gateway`

Meaning:

- nginx is running, backend target is down/unhealthy

Commands:

```bash
docker-compose ps
docker-compose logs --tail=200 flask-api
curl -i http://localhost:5000/health
```

Fix:

```bash
docker-compose restart flask-api
```

If model load issue appears, verify `model/model.pkl` exists in image/build context.

---

### D) `model.pkl not found` in backend logs

Meaning:

- Model artifact not copied into backend image

Commands:

```bash
# Local project
ls model/model.pkl

# Rebuild backend image
docker build -t <dockerhub_user>/diabetes-recommender-api:latest -f backend/Dockerfile .
docker push <dockerhub_user>/diabetes-recommender-api:latest

# EC2
docker-compose pull
docker-compose up -d
```

---

### E) SSH key permission errors

Meaning:

- `.pem` key file permissions too open

Fix (Windows):

- Restrict file permissions in file properties (Security -> Advanced)
- Keep only your user read access

Fix (Linux/macOS):

```bash
chmod 400 your-key.pem
```

---

### F) Docker permission denied (`Got permission denied while trying to connect to the Docker daemon socket`)

Meaning:

- User not in docker group or group not reloaded

Fix:

```bash
sudo usermod -aG docker $USER
exit
# SSH back in
```

---

### G) PowerShell `curl -i` asks for URI

Meaning:

- In PowerShell, `curl` maps to `Invoke-WebRequest`

Use instead:

```powershell
curl.exe -i http://<url>
# or
iwr -Uri "http://<url>" -Method GET
```

---

### H) Commands accidentally concatenated in terminal

Example issue:

- `curl ...Test-NetConnection ...` run as one command

Fix:

- Run one command per line
- Copy/paste carefully with line breaks

---

### I) Frontend works but prediction fails only in browser

Checks:

- DevTools Network -> request URL should be `/api/predict`
- Status should not be pending forever
- Check EC2 logs while submitting form

Commands:

```bash
docker-compose logs -f react-ui flask-api
```

If no POST appears in logs, recreate UI container:

```bash
docker-compose up -d --force-recreate react-ui
```

---

## 11) Day-2 Operations Commands

Update app after code change:

```bash
# Local
docker build -t <dockerhub_user>/diabetes-recommender-api:latest -f backend/Dockerfile .
docker build -t <dockerhub_user>/diabetes-recommender-ui:latest  -f frontend/Dockerfile .
docker push <dockerhub_user>/diabetes-recommender-api:latest
docker push <dockerhub_user>/diabetes-recommender-ui:latest

# EC2
docker-compose pull
docker-compose up -d
```

View running state:

```bash
docker-compose ps
docker ps
```

Live logs:

```bash
docker-compose logs -f flask-api react-ui
```

Cleanup unused images:

```bash
docker image prune -f
```

---

## 12) Final Verification Checklist

Before sharing your URL:

- `docker-compose ps` shows both containers running
- `curl http://localhost:5000/health` returns 200 JSON
- `curl http://localhost/api/health` returns 200 JSON
- `curl.exe http://<EC2_PUBLIC_IP>/api/health` from local returns 200
- Browser form submission returns result page with risk and recommendations

---

## 13) Learning Summary (Key Concepts)

- Docker image vs container
- Reverse proxy with nginx
- Container internal DNS (`flask-api` service name)
- Health checks and observability with logs
- AWS EC2 security groups (network firewall)
- Public IP changes on stop/start
- Auto-start on boot via systemd
- Fast diagnosis workflow: external check -> EC2 local check -> logs -> restart

---

If something breaks, start with these 4 commands on EC2:

```bash
docker-compose ps
curl -i http://localhost:5000/health
curl -i http://localhost/api/health
docker-compose logs --tail=100 flask-api react-ui
```

They identify most deployment failures in under 2 minutes.
