# A.Blog
Astro SSR / Node.js / SQLite. Use Node.js 22.13+ with node:sqlite.
Local entry: ../Start-Blog.cmd. Runtime data and secrets remain outside this repository.
Commands: npm test (isolated unit tests), npm run build (build), npm run verify (both), node tests/http-smoke.mjs (read-only checks against running localhost:3501).
Account service is disabled by default. Explicit authorization is required before setting BLOG_ACCOUNT_SCHEMA_INIT=1 against a confirmed database. BLOG_ACCOUNTS_ENABLED=1 enables account routes only after schema exists. BLOG_VERIFICATION_SECRET and HTTPS email/SMS gateway URLs and tokens must be supplied externally. Never commit real values.
Production: use HTTPS, set BLOG_ADMIN_PASSWORD externally, never enable local auth bypass. Set BLOG_DB_PATH and BLOG_MEDIA_PATH to authorized absolute external paths. Verify reverse proxy origin and upload limits before deployment.
Tests and build must be run in the authorized environment; source readback is not runtime acceptance.
