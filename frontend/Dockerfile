# Frontend (build context: repo root)
FROM oven/bun:1

WORKDIR /app

# Workspace manifests first for dependency caching
COPY package.json bun.lock ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN bun install --frozen-lockfile

# Copy app files
COPY frontend/astro.config.mjs frontend/tsconfig.json frontend/
COPY frontend/src/ frontend/src/
COPY frontend/public/ frontend/public/

WORKDIR /app/frontend

EXPOSE 4321

CMD ["bun", "run", "dev", "--host", "0.0.0.0"]
