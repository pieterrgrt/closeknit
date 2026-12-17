# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Chat (M3, second step): at `/chat` one conversation for the whole group and one for each floor you are on; a floor's chat is closed to everyone else, owners included, and goes with the floor. Messages come in pages of fifty, oldest first, and the open chat checks for new ones every fifteen seconds. Authors delete their own messages, owners and admins any in a chat they can read. Table `messages`, with the same rules in the database; nothing can be edited. At most 120 chat messages per person per quarter of an hour.
- Reporting (DSA art. 16 and 17, first step): members report a message or a reply on the notice board, with a reason and an optional explanation. Owners and admins review open reports at `/meldingen` and delete or keep with written reasons. The reporter sees what happened, and the writer sees what of theirs was deleted and why. Nobody sees who reported. Table `reports`, written only through `SECURITY DEFINER` functions; a report keeps no copy of the text.
- Notice board (M3, first step): members write messages at `/prikbord` with a title, an optional text and the floor it is for, and reply on the page of a message. Everyone in the group can read everything; the board can be filtered by floor and goes back in pages of twenty. Authors delete their own messages and replies, owners and admins delete any and pin messages. Deleting is for real. Tables `actors`, `posts` and `comments`, with the same rules in the database. At most thirty messages and replies per person per quarter of an hour.
- Groups, members and invitations (M2): create a group at `/groepen/nieuw` with its floors, and get its own subdomain. Invite people with a link or QR code (also as a printed sheet), valid for 7, 30 or 90 days, optionally for a limited number of people, and withdraw it at any time. A group can approve new members first. Owners and admins let people in, remove them and manage the floors; members pick their floor and can leave. Tables `memberships`, `subgroups`, `subgroup_members` and `invites`, with roles checked in the database as well. The session cookie now covers the subdomains of the groups, and signing in returns to the invitation. Development with groups needs `http://closeknit.localhost:<port>` instead of plain `localhost`.
- Passkeys (M1, third step): after signing in with a link you can add a passkey at `/inloggen` and from then on sign in with it, without e-mail. Passkeys are discoverable (no address needed), listed with the device and when they were last used, and can be removed. A signature counter that does not go up is refused. Built on SimpleWebAuthn; the relying party is the host name of `ORIGIN`.
- Signing in with a link by e-mail (M1, second step): `/inloggen` in Dutch and English, a confirmation page behind the link (so mail scanners cannot use it up), a session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`, 30 days) and signing out at `/uitloggen` (POST only). At most three links per address and ten per IP address per quarter of an hour. Mail goes out over SMTP (`SMTP_URL`, `MAIL_FROM`); without it the link is logged in development and signing in is refused in production.
- Accounts and sessions in the database (M1, first step): `users`, `login_tokens` and `sessions`. Only SHA-256 hashes of tokens are stored; magic-link tokens are single use and last 15 minutes. The app role sees only the signed-in user's own account and sessions; signing in goes through three `SECURITY DEFINER` functions. No sign-in page or e-mail yet.
- Clickable demo at `/demo` with sample data for one building: overview, notice board, chat per floor with threads, calendar with sign-ups, lending corner, poll and the sign-in screen. Light and dark theme, five group accents, Instrument Sans (self-hosted) and the Closeknit logo. Nothing is stored; the home page opens the demo for now.
- Monorepo with the SvelteKit app (`apps/web`) and the database package (`packages/db`).
- PostgreSQL schema with Drizzle migrations and a `groups` table.
- Tenant isolation with Row Level Security: a restricted app role, a per-transaction group context and a slug lookup that works before any context exists.
- The app refuses to start with a database role that bypasses Row Level Security.
- `/healthz` health check, strict Content Security Policy and security headers.
- Docker image and Docker Compose setup with a one-shot migration service.
- CI: lint, type checks, licence headers, unit, database and end-to-end tests, and a Docker Compose smoke test.
- Production deployment: Caddy build with DNS plugins (Infomaniak, Hetzner) for the wildcard certificate, `docker-compose.prod.yml`, `deploy/Caddyfile` and `docs/deploy.md`.
- AGPL-3.0-or-later licence, DCO-based contribution guide and SPDX headers.
