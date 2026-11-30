# Backend (build context: repo root)
FROM oven/bun:1

WORKDIR /app

# Workspace manifests first for dependency caching
COPY package.json bun.lock ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN bun install --frozen-lockfile

# Copy source and configs (not .env / db / data)
COPY backend/vite.config.ts backend/tsconfig.json backend/
COPY backend/src/ backend/src/

WORKDIR /app/backend

EXPOSE 3001

CMD ["bun", "--bun", "vite"]
