FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN HUSKY=0 npm ci
COPY . .
RUN npm run build:server

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
ENV DIST_DIR=/app/dist-server
ENV DATA_DIR=/data
COPY --from=build /app/dist-server ./dist-server
COPY server ./server
RUN useradd --system --uid 10001 app && mkdir -p /data && chown -R app /data /app
USER app
VOLUME ["/data"]
EXPOSE 3001
CMD ["node", "server/server.mjs"]
