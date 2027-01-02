
# GameVault Hosting and HTTPS Preparation

Jira: GVFT-68

## Status

Infrastructure preparation only.
Production deployment requires project lead approval.

## Proposed Architecture

Internet
  |
HTTPS Reverse Proxy
  |
Next.js Frontend
  |
NestJS Backend
  |
Private PostgreSQL Database

Only the reverse proxy should expose public HTTP/HTTPS ports.
Backend and PostgreSQL services must remain private.

## Application Configuration

Frontend:
- Next.js standalone production server.
- Internal container port: 3000.
- Browser API requests use the same-origin /api path.
- BACKEND_URL must match the approved backend destination.
- The current frontend rewrite destination is build-time configuration.

Backend:
- NestJS production application.
- PORT must be explicitly configured.
- Production startup: npm run start:prod.
- Database configuration uses environment variables.

Database:
- PostgreSQL.
- Persistent database storage.
- TypeORM synchronize remains disabled.
- Schema changes use reviewed migrations.

## HTTPS Requirements

- Use a valid certificate for the approved production domain.
- Redirect HTTP traffic to HTTPS.
- Enable TLS 1.2 or newer.
- Configure automatic certificate renewal.
- Preserve the approved host and forwarded protocol headers.
- Restrict trust of forwarded headers to the approved proxy.
- Validate secure cookie and CSRF behavior after auth integration.
- Enable HSTS after HTTPS configuration is verified.

## Deployment Sequence

1. Confirm approved hosting provider and domain.
2. Confirm Docker Compose service names and networking.
3. Verify production environment configuration.
4. Create persistent database storage.
5. Verify backup and recovery readiness.
6. Run approved database migrations.
7. Start backend and frontend services.
8. Configure HTTPS reverse proxy.
9. Verify service health and API routing.
10. Complete security and acceptance checks.

## Acceptance Checklist

- [ ] Approved production domain resolves correctly.
- [ ] HTTPS certificate is valid.
- [ ] HTTP redirects to HTTPS.
- [ ] Frontend is accessible through HTTPS.
- [ ] API requests reach the correct backend.
- [ ] Authentication works through the approved topology.
- [ ] PostgreSQL is not publicly accessible.
- [ ] Database data survives container replacement.
- [ ] Backup and recovery procedures are verified.
- [ ] Project lead approves deployment.

## Pending Coordination

Hosting provider, production domain, reverse proxy product,
Compose service names and final authentication topology
require confirmation.

No production deployment has been performed.
