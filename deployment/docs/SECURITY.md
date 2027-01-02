
# GameVault Deployment Security

Jira: GVFT-68

## Network Isolation

- Expose only approved reverse proxy ports.
- Do not publish PostgreSQL port 5432 publicly.
- Keep backend services on private application networks.
- Restrict database access to authorized backend and
  maintenance services.
- Restrict administrative SSH access.

## Environment Configuration

Required database configuration names:

- DB_HOST
- DB_PORT
- DB_USERNAME
- DB_PASSWORD
- DB_DATABASE

Application configuration includes PORT and the approved
authentication environment variables.

Frontend routing uses BACKEND_URL.

The final environment contract must follow the approved
backend and authentication implementation.

## Secrets Management

- Never commit real environment files.
- Never include credentials in Docker build arguments.
- Never include passwords in screenshots or Jira evidence.
- Use restricted environment files or approved secret storage.
- Rotate exposed or compromised credentials.
- Use separate credentials for development, testing
  and production.

## Database Security

- Use a dedicated application database account.
- Apply least-privilege database permissions.
- Avoid using the PostgreSQL superuser for application runtime.
- Keep TypeORM synchronize disabled.
- Use reviewed migrations for schema changes.
- Enable verified database TLS where required by the
  approved hosting topology.

## Container Security

- Run application containers as non-root where supported.
- Use reviewed base images and locked dependencies.
- Exclude secrets and local development files from images.
- Restrict unnecessary container privileges.
- Do not mount the Docker socket into application containers.

## Authentication Integration

Final deployment must verify:

- Secure HttpOnly cookies.
- Approved SameSite and cookie scope.
- CSRF protection.
- Session expiration and revocation.
- Server-side role and resource authorization.
- Correct trusted proxy configuration.
- Authentication rate limiting.

These requirements are not claimed as implemented by GVFT-68.

## Operational Security

- Restrict access to backups.
- Encrypt backups at rest using approved storage.
- Avoid logging passwords, tokens or personal information.
- Restrict production Swagger access according to policy.
- Review dependency vulnerabilities before release.
- Monitor certificate expiration and service failures.

## Verification Status

Source-level infrastructure preparation only.

Production network isolation, authentication behavior,
database permissions and HTTPS security require independent
verification after prerequisite release.
