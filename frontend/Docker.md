
# GameVault Frontend Docker Deployment

## Overview

The frontend uses a multi-stage Docker build with Next.js
standalone output and a non-root production runtime.

## Configuration

- Base image: Node.js 24 Bookworm Slim
- Package manager: pnpm 12.30.1
- Dependency installation: frozen lockfile
- Container port: 3000
- Runtime user: nextjs (UID 1001)
- Health check: HTTP GET /

## Build

Run from the frontend directory:

```bash
docker build \
  --build-arg BACKEND_URL=http://host.docker.internal:4000 \
  -t gamevault-frontend:gvft67 \
  .
```

BACKEND_URL is a build-time configuration value.
Rebuild the image when the backend destination changes.

The example URL is intended for local testing only.
Production routing must follow the approved deployment contract.

## Run

```bash
docker run -d \
  --name gamevault-frontend-gvft67 \
  -p 127.0.0.1:3100:3000 \
  gamevault-frontend:gvft67
```

Open http://localhost:3100 in a browser.

## Verification

```bash
docker logs gamevault-frontend-gvft67

docker exec gamevault-frontend-gvft67 id

docker inspect \
  --format '{{.State.Health.Status}}' \
  gamevault-frontend-gvft67

curl -I http://localhost:3100/
curl -I http://localhost:3100/login
curl -I http://localhost:3100/logo.svg
```

## Security

- Production application runs as a non-root user.
- Local environment files and private key files are
  excluded from the Docker build context.
- Development dependencies are not copied wholesale
  into the final runtime image.
- Secrets must not be passed through Docker build arguments.
- HTTPS termination and private backend/database networking
  must follow the approved deployment architecture.

## Local verification results

Baseline: 0dcd893bf2a5086dba64ae77c8e0449c8265f702

- Linux ARM64 Docker image build: passed
- Frozen dependency installation: passed
- Next.js production compilation: passed
- Static page generation: 28/28
- ESLint: passed
- TypeScript: passed
- Container startup: passed
- Container health check: healthy
- Non-root runtime: verified
- Homepage, login and logo requests: HTTP 200
- Mock API proxy test: developer-confirmed

## Known limitations

- Production architecture and Compose integration require
  final coordination with the project lead.
- Actual backend and authentication integration remain
  subject to prerequisite readiness.
- Google Fonts require network access during the build.
- Local build emitted legacy Docker builder, npm install
  script and system UID warnings without build failure.
- Production HTTPS and recovery verification are outside
  this frontend container verification scope.

## Stop

```bash
docker stop gamevault-frontend-gvft67
docker rm gamevault-frontend-gvft67
```

## Jira

GVFT-67 - Frontend Docker configuration
