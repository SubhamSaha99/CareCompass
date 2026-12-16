# CareCompass
International travelers and domestic tourists from other states who fall ill in unfamiliar cities don't know which hospitals or clinics to visit, whether doctors speak their language, or what treatment costs to expect, and they need dedicated tourist medical assistance helplines connecting them with verified English-speaking healthcare providers.

The API allows browser requests from `http://localhost:5173` and
`http://127.0.0.1:5173` by default. Set `CORS_ALLOWED_ORIGINS` in the backend
environment to a comma-separated list of exact origins for other deployments,
for example `https://carecompass.example.com`.

Set `JWT_SECRET` to a private value containing at least 32 bytes. The API uses
access tokens capped at 15 minutes and 24-hour rotating refresh tokens. Refresh tokens are
accepted once; clients should replace both tokens whenever `/api/v1/auth/Refresh`
returns successfully. Send the access token as a bearer token to
`/api/v1/auth/Logout` to revoke that session. Active sessions and refresh-token
hashes are stored in MongoDB's `user_sessions` collection; Redis is used for
login-attempt rate limits.
