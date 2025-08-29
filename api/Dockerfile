FROM node:22-alpine AS builder

WORKDIR /app

RUN apk add --no-cache libc6-compat
RUN corepack enable

COPY package*.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm run build

RUN pnpm prune --prod

ENV SERVER_HOST=0.0.0.0
ENV SERVER_PORT=8080
ENV CORS_ORIGINS=http://localhost:3000
ENV JWT_SECRET=secret
ENV DATABASE_URL=postgres://postgres:postgres@localhost:5432/cwp-db
ENV STORAGE_DIR=storage

RUN mkdir -p storage && chown -R node:node /app

EXPOSE 8080

USER node

CMD ["pnpm", "start"] 