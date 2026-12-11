FROM node:24-alpine AS base
WORKDIR /app

FROM base AS dev
ENV NODE_ENV=development
ENV PORT=3001
ENV HOSTNAME=0.0.0.0
COPY package.json package-lock.json ./
COPY packages ./packages
COPY web/package.json ./web/package.json
COPY mobile/package.json ./mobile/package.json
RUN npm ci --workspaces --include-workspace-root
COPY web ./web
EXPOSE 3001
CMD ["npm", "--workspace=web", "run", "dev"]

FROM base AS builder
COPY package.json package-lock.json ./
COPY packages ./packages
COPY web/package.json ./web/package.json
COPY mobile/package.json ./mobile/package.json
RUN npm ci --workspaces --include-workspace-root
COPY web ./web
ENV NODE_ENV=production
RUN npm --workspace=web run build

FROM node:24-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME=0.0.0.0
COPY --from=builder /app/web/.next/standalone ./
COPY --from=builder /app/web/.next/static ./web/.next/static
COPY --from=builder /app/web/public ./web/public
EXPOSE 3001
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3001/login').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "web/server.js"]
