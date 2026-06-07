FROM oven/bun:1.3.14

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY server/package.json ./server/package.json
RUN cd server && bun install --production

COPY . .

RUN bun run build

WORKDIR /app/server

ENV NODE_ENV=production
ENV PORT=3324
ENV DATA_DIR=/app/server/data

EXPOSE 3324

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD bun -e "const r = await fetch('http://127.0.0.1:3324/readyz'); if (!r.ok) process.exit(1)"

CMD ["node", "--experimental-strip-types", "src/index.ts"]
