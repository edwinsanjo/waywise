FROM node:24-alpine AS base
WORKDIR /app
COPY package.json ./
RUN mkdir -p /app/data
EXPOSE 3000

FROM base AS dev
ENV NODE_ENV=development
ENV HOST=0.0.0.0
ENV PORT=3000
COPY src ./src
CMD ["node", "--watch", "src/server.js"]

FROM base AS prod
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
COPY src ./src
HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
