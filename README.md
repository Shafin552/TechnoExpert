# TECHNOEXPERT website + CMS API

This workspace contains the public website, an authenticated CMS, a NestJS REST API, and an Oracle relational schema. The only intentionally deferred experience layer is the advanced animation/3D work. Current page motion is restrained CSS reveal and hero artwork.

## Local setup

Requirements: Node.js 20+, Oracle Database 19c+ (or Oracle Free), and Oracle Instant Client when using Thick mode.

1. Create an Oracle schema/user and run [`database/schema.sql`](database/schema.sql), then [`database/seed.sql`](database/seed.sql). For an existing installation, apply any new SQL files in [`database/migrations`](database/migrations) once; the service detail enhancements require `002_service_detail_content.sql`.
2. Copy [`api/.env.example`](api/.env.example) to `api/.env`, then set Oracle connection details, a long random `JWT_SECRET`, the public API URL, and allowed web origin.
3. From the repository root, run `npm install` for the Vite frontend.
4. Run `npm --prefix api install` for the API.
5. Create the first administrator with `npm --prefix api run create-admin` (reads `api/.env`). The password is Argon2id hashed.
6. Start the API with `npm run api:dev` and the website with `npm run dev`. `npm run dev:full` starts both processes after both installs.
7. Open `/admin` to sign in. API documentation is at `http://localhost:4000/api/docs`.

The public app uses `VITE_API_URL` from the root `.env` (defaults to `http://localhost:4000/api/v1`). Oracle is accessed only by the API. Admin authentication uses an HTTP-only cookie and CSRF token. Public inquiries and applications are written to Oracle.

## Included API areas

- Oracle-backed public content lists and detail records.
- Admin session login/logout, role/permission checks, CRUD for structured CMS collections, dashboard counts, inquiry workflow, and application review endpoints.
- Home page, global settings/navigation/footer, service capabilities/packages, product modules/partners/users, SEO metadata, media metadata, careers, inquiries, and audit schema.
- Oracle pool configuration, parameterized SQL, content allowlists, CORS, rate limiting, security headers, validation pipe, safe error responses, and Swagger documentation.

## Before launch

The workspace cannot connect to a live Oracle database until valid Oracle credentials and a reachable service are configured. Email delivery, production object storage/scanning for applicant CVs, MFA/password reset, and deployment infrastructure also need provider choices and credentials. These integrations are not represented as live. Replace generic editorial copy with verified TECHNOEXPERT details, and add genuine projects, products, team profiles, feedback, office address, and job listings before publication.
