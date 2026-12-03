# Authentication and account email configuration

The user, host, and admin apps use the shared Express API at `/api/v1`. Set these values in `Express-api/.env.development` for local development (do not commit that file):

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-mailbox@gmail.com
SMTP_PASS=your-provider-app-password
SMTP_FROM=EscapeRental <your-mailbox@gmail.com>

USER_FRONTEND_URL=http://localhost:3000
HOST_FRONTEND_URL=http://localhost:5174
ADMIN_FRONTEND_URL=http://localhost:5173

ORIGINS=http://localhost:3000,http://localhost:5174,http://localhost:5173
COOKIE_SAME_SITE=lax
COOKIE_DOMAIN=
```

Use your email provider's SMTP credentials. For Gmail, use an app password for an account with two-step verification enabled; the regular account password will not work. `SMTP_PASS` should be stored only in the API environment, never in a frontend `.env` file. In production, configure SMTP and the three public frontend URLs before starting the API; startup rejects incomplete/missing SMTP configuration.

For production, serve all apps and the API over HTTPS and configure the cookie settings for the deployment topology. Set `COOKIE_SAME_SITE=none` when the apps and API are cross-site, which also requires secure cookies. Set `COOKIE_DOMAIN` to a shared parent domain only when the API and frontends are on subdomains of that domain; leave it blank for unrelated domains. Add every exact frontend origin to `ORIGINS`.

The reset and verification emails link to `/reset-password` and `/verify-email` on the user's role-specific frontend. Reset and email-verification tokens expire after 15 minutes and are stored as hashes. For local development without SMTP, the API starts with a warning; account recovery emails cannot be delivered until SMTP is configured.
