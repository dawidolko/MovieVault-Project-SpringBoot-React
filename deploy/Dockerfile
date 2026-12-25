# Dockerfile: the public demo of MovieVault: nginx on port 3000 with the built pages, and the Spring Boot API behind it on
# 127.0.0.1:8080, both as an ordinary user. Built on the server by deploy/release.sh, with the root of the repository as
# the context. The database lives in the memory of the API (profile "demo"), so there is no volume.
# What stays out of the image is listed in Dockerfile.dockerignore.
FROM maven:3.9-eclipse-temurin-21-alpine AS api
WORKDIR /app
COPY backend/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY backend/src/main src/main
RUN MAVEN_OPTS=-Xmx512m mvn -q -B -DskipTests package

FROM node:26-alpine@sha256:c6ad9e9c1d80f6eb607c26b4b0a132ff7a2344fad1c78ea3baa2a7d4c8de6d94 AS pages
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY frontend .
RUN VITE_DEMO=true NODE_OPTIONS=--max-old-space-size=1536 npm run build

FROM eclipse-temurin:21-jre-alpine
RUN apk add --no-cache nginx && adduser -D -H -u 1001 demo
WORKDIR /app
COPY --from=api /app/target/movievault-1.0.0.jar app.jar
COPY --from=pages /app/dist public
COPY deploy/nginx.conf /etc/nginx/demo.conf
COPY deploy/nginx-headers.conf /etc/nginx/demo-headers.conf
COPY --chmod=755 deploy/start.sh /usr/local/bin/start-demo
USER demo
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 --start-period=120s CMD wget -q -O /dev/null http://127.0.0.1:3000/up
CMD ["start-demo"]
