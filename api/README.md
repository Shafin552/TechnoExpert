# NestJS API

The API is the only service that connects to Oracle. It uses parameterized Oracle statements, a pooled connection, per-record soft deletes, HttpOnly auth cookies, CSRF checks, Argon2id password hashes, role permissions, CORS allowlisting, Helmet, rate limiting, safe error responses, and Swagger docs.

## Bootstrap

1. Copy `.env.example` to `.env` and set Oracle credentials, a 32+ character random `JWT_SECRET`, `WEB_ORIGIN`, and `PUBLIC_API_URL`.
2. Create the Oracle tables using `database/schema.sql`, then apply `database/seed.sql`.
   For an existing database, apply `database/migrations/002_service_detail_content.sql` once before using the expanded service detail editor.
3. Install API dependencies from the repository root with `npm --prefix api install`.
4. Create the first admin with `npm --prefix api run create-admin`.
5. Run `npm run api:dev` from the repository root. Swagger is served at `/api/docs`.

Images uploaded through the CMS are content-signature checked and stored under `MEDIA_ROOT`; CVs are restricted to PDF, signature-checked, stored under `PRIVATE_UPLOAD_ROOT`, and only returned by a protected admin route. For multi-instance production, point both roots at private object storage and add malware scanning/retention policies.

Set SMTP variables to turn on new inquiry and job application notifications. The API still saves submissions if email is not configured; it logs that notification delivery was skipped.

## Main routes

- Public collections and details: `/api/v1/public/{services,products,resources,team,jobs,faqs,industries,projects,feedback}`.
- Service detail data: `/api/v1/public/services/:slug/{capabilities,packages,stats,partners,feedback}`.
- Public supporting data: `/api/v1/public/{home,about,founder,journey,settings,navigation,footer}`.
- Public submissions: `/api/v1/public/inquiries`, `/api/v1/public/applications/with-cv`.
- Session: `/api/v1/auth/{login,logout,me}`.
- Admin records: `/api/v1/admin/{services,products,resources,team,jobs,faqs,industries,projects,feedback,...}` with GET/POST/PATCH/DELETE.
- Admin operations: dashboard, inquiries, applications/CV download, users, media upload, and audit listing.
