# Backend
FROM oven/bun:1

WORKDIR /app

# Copy package files first for caching
COPY package*.json bun.lock* ./
RUN bun install

# Copy source and configs
COPY vite.config.ts tsconfig.json ./
COPY src/ ./src/

EXPOSE 3001

CMD ["bun", "--bun", "vite"]
