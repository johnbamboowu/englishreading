# 多阶段构建：构建 + 生产镜像
FROM node:20-slim AS builder
WORKDIR /app

# 先装依赖（利用 Docker 缓存）
COPY package.json package-lock.json* ./
RUN npm ci

# 复制源码并构建
COPY . .
RUN npm run build

# 生产镜像
FROM node:20-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=9000

# 复制 standalone 产物
COPY --from=builder /app/.next/standalone/edu-site/ ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 9000

CMD ["node", "server.js"]