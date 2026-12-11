FROM node:24-alpine AS dev
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages ./packages
COPY web/package.json ./web/package.json
COPY mobile/package.json ./mobile/package.json
RUN npm ci --workspaces --include-workspace-root
COPY mobile ./mobile
EXPOSE 8081
CMD ["npm", "--workspace=mobile", "exec", "--", "expo", "start", "--host", "lan", "--port", "8081"]
