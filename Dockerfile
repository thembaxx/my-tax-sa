FROM node:24-bookworm-slim
WORKDIR /project
RUN npm install --global pnpm@12.29.0
COPY . .
RUN pnpm install --frozen-lockfile
CMD ["node","apps/api/server.mjs"]
