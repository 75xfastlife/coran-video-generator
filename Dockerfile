# Backend Coran Video Generator – Railway / Render / Fly.io
FROM node:20-bookworm-slim

# FFmpeg requis pour le rendu vidéo
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copie minimale pour le monorepo
COPY package.json ./
COPY apps/api ./apps/api
COPY packages ./packages

# Dépendances API
WORKDIR /app/apps/api
RUN npm install --omit=dev 2>/dev/null || npm install

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

# Dossier de stockage temporaire
RUN mkdir -p /tmp/storage/jobs

CMD ["npx", "tsx", "apps/api/src/index.ts"]
