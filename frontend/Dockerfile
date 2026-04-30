# frontend/Dockerfile
# Build context must be the PROJECT ROOT (diabetes-recommender/).
#
# Usage (from project root):
#   docker build -t diabetes-ui -f frontend/Dockerfile .

# ── Stage 1: build the React/Vite app ────────────────────────────────────────
FROM node:18-alpine AS builder

WORKDIR /app

# Install dependencies first (layer cache-friendly)
COPY frontend/package*.json ./
RUN npm ci

# Copy the rest of the frontend source
COPY frontend/ .

# .env.production is already in the frontend/ directory;
# Vite reads it automatically during `npm run build`.
RUN npm run build
# Output: /app/dist — static HTML/CSS/JS bundle

# ── Stage 2: serve with nginx ─────────────────────────────────────────────────
FROM nginx:alpine

# Copy the built static files
COPY --from=builder /app/dist /usr/share/nginx/html

# Replace the default nginx config with our reverse-proxy config
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
