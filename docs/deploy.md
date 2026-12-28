# Deploying Pantoffel

This guide puts Pantoffel on a single server with HTTPS on `pantoffel.app` and one subdomain per group (`ahorn12.pantoffel.app`). The old name, `closeknit.eu` and `closeknit.nl`, and the `www` names forward to `pantoffel.app`. It is written for a Hetzner Cloud server but works on any Linux server with Docker.

> **Status:** until milestone M2 the app is a placeholder page plus `/healthz`. Deploying now proves the whole chain (DNS, certificates, Docker, database) before there is anything to lose.

## What runs where

```
internet ──443──> caddy ──> web (SvelteKit) ──> db (PostgreSQL 17)
                    │                              ▲
            certificates (Let's Encrypt)     migrate (runs once per deploy)
```

- **caddy** terminates HTTPS and is the only container with published ports (80, 443). It is built with DNS plugins (Infomaniak and Hetzner), because a wildcard certificate (`*.pantoffel.app`) can only be issued through a DNS challenge.
- **web** and **db** have no published ports; they are reachable from other containers only.
- **migrate** applies database migrations as the owner role and provisions the restricted app role, then exits. The app refuses to start if its role could bypass Row Level Security.

The files: `docker-compose.yml` (base), `docker-compose.prod.yml` (production overrides and Caddy), `deploy/Caddy.Dockerfile`, `deploy/Caddyfile` and `deploy/env.example`.

## 1. Domains and DNS

1. Register your domains (here `pantoffel.app`, and `closeknit.eu` and `closeknit.nl` for the old name) on the name of Aldus Lab, with a shared mailbox as contact so the stichting can take over later.
2. Decide where the DNS is hosted, that is, which nameservers the domains use. pantoffel.app uses **Infomaniak** (the registrar's own DNS); **Hetzner DNS** works as well. Check with `resolvectl query --type=NS pantoffel.app`. The records and the API token below must be at that same place, or the certificate challenge cannot be answered.
3. Create these records there. Find the addresses of your server in the Hetzner Cloud console.

| Name                               | Type       | Value                                                            |
| ---------------------------------- | ---------- | ---------------------------------------------------------------- |
| `pantoffel.app`                    | A          | the server's IPv4 address                                        |
| `pantoffel.app`                    | AAAA       | an address inside the server's IPv6 block, usually `<prefix>::1` |
| `*.pantoffel.app`                  | A          | the same IPv4 address                                            |
| `*.pantoffel.app`                  | AAAA       | the same IPv6 address                                            |
| `closeknit.eu`, `www.closeknit.eu` | A and AAAA | the same addresses                                               |
| `closeknit.nl`                     | A          | the same IPv4 address                                            |
| `closeknit.nl`                     | AAAA       | the same IPv6 address                                            |
| `www.closeknit.nl`                 | A and AAAA | the same addresses                                               |

Always create both A and AAAA: many mobile and student networks still lack IPv6, and some are IPv6-only.

4. Create an **API token** that may edit the DNS zones, and put it in `.env` as `DNS_API_TOKEN`, with `DNS_PROVIDER` set to `infomaniak` or `hetzner`. Caddy uses it to answer the certificate challenge; it never reaches the app. Anyone with this token can change your DNS, so keep it out of git and chat.

   **Infomaniak:** in the Manager, open [API tokens](https://manager.infomaniak.com/v3/infomaniak-api), create a token with the scopes `domain:read`, `dns:read` and `dns:write`, and copy it right away. Test it:

   ```sh
   curl -sS -H "Authorization: Bearer $DNS_API_TOKEN" https://api.infomaniak.com/2/domains/pantoffel.app/zones | head -c 300
   ```

   **Hetzner:** in the [Hetzner Console](https://console.hetzner.com), open the **project** that holds the DNS zone, then _Security_, _API tokens_, _Generate API token_ with **Read & Write**. The build uses `caddy-dns/hetzner/v2`, which talks to the Console's Cloud DNS API; tokens and zones of the old `dns.hetzner.com` console do not work with it. Test it:

   ```sh
   curl -sS -H "Authorization: Bearer $DNS_API_TOKEN" https://api.hetzner.cloud/v1/zones | head -c 300
   ```

   A JSON answer that mentions your domain means the token works; `unauthorized` or `forbidden` means the token or its rights are wrong.

## 2. The server

1. Create a Hetzner Cloud server, for example CX22 in Falkenstein or Helsinki, with Ubuntu 24.04, your SSH key and **backups enabled**.
2. Add a Hetzner **Cloud Firewall** that allows inbound TCP 22, 80 and 443, and UDP 443 (HTTP/3). Use this rather than `ufw`: Docker writes its own firewall rules and bypasses `ufw`.
3. Log in and install Docker Engine and the Compose plugin following the [official instructions](https://docs.docker.com/engine/install/ubuntu/). You need Compose 2.24 or newer (the production file uses `!reset`).
4. Optional but recommended, so Caddy sees real client addresses over IPv6 as well: in `/etc/docker/daemon.json` put

```json
{ "ipv6": true, "fixed-cidr-v6": "fd00:db8:1::/64", "ip6tables": true }
```

and run `sudo systemctl restart docker`.

## 3. First deploy

```sh
sudo git clone https://github.com/pieterrgrt/closeknit /opt/closeknit
cd /opt/closeknit
sudo cp deploy/env.example .env
sudo chmod 600 .env
sudo nano .env        # fill in every value; generate passwords with: openssl rand -hex 24
sudo docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

The first build takes a few minutes (it compiles Caddy and the app). Then follow Caddy while it requests the certificates:

```sh
sudo docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f caddy
```

Look for `certificate obtained successfully`. DNS changes can take a while to spread, so a failed first attempt that succeeds on retry is normal.

**Testing without using up Let's Encrypt's limits:** add `acme_ca https://acme-staging-v02.api.letsencrypt.org/directory` to the global block at the top of `deploy/Caddyfile` while experimenting, and remove it again afterwards. Staging certificates are not trusted by browsers.

To save typing, you can put the file list in your environment: `export COMPOSE_FILE=docker-compose.yml:docker-compose.prod.yml`.

## 4. Check that it works

```sh
curl -sS https://pantoffel.app/healthz              # {"status":"ok"}
curl -sS https://anything.pantoffel.app/healthz     # the wildcard certificate and routing
curl -sSI https://closeknit.nl/ | head -3          # 301, Location: https://pantoffel.app/
curl -6 -sS https://pantoffel.app/healthz           # IPv6
```

Until M2 every subdomain shows the same placeholder page; routing per group comes with the group feature.

## 5. Updating

```sh
cd /opt/closeknit
sudo git pull
sudo docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

Migrations run automatically before the new app starts. The site is unavailable for a few seconds during the switch. To go back, check out the previous commit and run the same command; migrations are forward-only, so restore a backup if one of them must be undone.

## 6. Backups

Hetzner's server backups are a safety net, not a database backup. Add a daily dump (as root: `sudo crontab -e`):

```cron
0 3 * * * cd /opt/closeknit && docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T db pg_dump -U closeknit -Fc closeknit > /var/backups/closeknit/closeknit-$(date +\%F).dump && find /var/backups/closeknit -name '*.dump' -mtime +14 -delete
```

Create `/var/backups/closeknit` first (`sudo mkdir -p /var/backups/closeknit`), and copy the dumps **off this server** as well, for example to a Hetzner Storage Box or Object Storage in another location. A backup on the same disk does not survive losing the server.

Restore into a running stack:

```sh
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T db \
  pg_restore -U closeknit -d closeknit --clean --if-exists < closeknit-2026-10-24.dump
```

Try a restore on a spare machine before you rely on it. Scheduled backups with monitoring belong to milestone M5; this is the minimum until then.

## Handling reports

Notices from the form at `/melden`, and reports that a group left open for seven days, are decided at `/beheer/meldingen`. That page only exists for operators. Add one by hand, after that person signed in once:

```sh
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec db \
  psql -U closeknit -d closeknit -c "insert into operators (user_id) select id from users where email = 'you@example.org'"
```

It should answer `INSERT 0 1`. Replies, chat messages and polls have no address that the form recognises. The decision is then recorded, but deleting is up to you: find the row by its text in `comments`, `messages` or `polls` with `psql` as above, check that it is the right one, and delete it by its `id`.

An operator sees what was reported in any group, but nothing else of it. E-mails about new notices go to `CONTACT` in `apps/web/src/lib/i18n/legal.ts`.

## Logs

The privacy statement says that the logs of the app are deleted after 14 days. Docker does not do that by itself: its default `json-file` driver keeps everything until the container is replaced, and can only rotate by size. On pantoffel.app a nightly job outside this repository empties the log files and deletes what is older than 14 days. On your own server, set up something similar, or change the period in `apps/web/src/lib/i18n/legal.ts`.

## Behind an existing nginx

If nginx on the same server already uses ports 80 and 443, nginx keeps those ports and passes Pantoffel's TLS traffic to Caddy **without decrypting it**, so Caddy keeps handling its own certificates (including the wildcard). nginx looks at the domain name in the TLS handshake (SNI) and chooses: Pantoffel names go to Caddy, everything else goes to your existing sites.

This changes how your existing sites listen on 443, so they briefly restart. The configuration in `deploy/nginx/` was tested in an nginx container: routing by name (also upper case and look-alike names such as `notpantoffel.app`), and visitors' addresses reach your existing sites unchanged. It was not tested against your actual sites, so work through it with the backup at hand.

```
visitor ──443──> nginx stream (SNI) ──pantoffel.app, *.pantoffel.app, … (PROXY protocol)──> Caddy 127.0.0.1:18443
                                    └─everything else (PROXY protocol)──> your sites 127.0.0.1:8444
visitor ──80───> nginx http  ──pantoffel names──> 301 to https; your other sites as before
```

**1. Prepare**

```sh
sudo cp -a /etc/nginx /etc/nginx.bak-$(date +%F)          # your way back
nginx -V 2>&1 | tr ' ' '\n' | grep -E 'stream'            # needs stream and stream_ssl_preread
sudo apt install libnginx-mod-stream                       # if the stream module is missing
sudo grep -rnE 'listen.*443' /etc/nginx/                   # every place that must change (step 3)
```

**2. Caddy on other ports.** In `.env` on the server, uncomment `CADDY_BIND=127.0.0.1`, `CADDY_HTTP_PORT=18080`, `CADDY_HTTPS_PORT=18443` and `TRUSTED_PROXY=172.16.0.0/12` (8080 and 8443 are often taken, for example by Nextcloud AIO; check with `sudo ss -tlnp`), and start the stack as usual. Caddy asks for its certificates through DNS, so it needs nothing from outside yet.

`TRUSTED_PROXY` lets Caddy take the visitor's address from the PROXY header that nginx adds; the app needs it to limit sign-in attempts per address. The value covers Docker's default networks, because Caddy sees nginx as the gateway of its network (check yours with `docker network inspect closeknit_default`). Never set it without `CADDY_BIND=127.0.0.1`.

**3. Move your existing sites off port 443.** In each site that has a `listen ... 443` line:

- `listen 443 ssl ...;` becomes `listen 127.0.0.1:8444 ssl proxy_protocol ...;` (keep the other parameters such as `http2` or `default_server`).
- Delete `listen [::]:443 ssl ...;`. IPv6 visitors now arrive through the new front on 443 as well.

Then tell nginx to read the visitor's address from the PROXY header, once, in `/etc/nginx/conf.d/realip.conf`:

```nginx
set_real_ip_from 127.0.0.1;
real_ip_header proxy_protocol;
```

Certbot keeps working (it validates over port 80), but if you let `certbot --nginx` install a certificate in a new site, check afterwards that it did not add a plain `listen 443`.

**4. Add the front on 443 and the redirect on 80**

```sh
sudo mkdir -p /etc/nginx/stream.d
sudo cp deploy/nginx/stream.conf /etc/nginx/stream.d/closeknit.conf
sudo cp deploy/nginx/closeknit-http.conf /etc/nginx/conf.d/closeknit.conf
```

Add this to `/etc/nginx/nginx.conf` at the top level, next to the `http { ... }` block (not inside it):

```nginx
stream {
    include /etc/nginx/stream.d/*.conf;
}
```

**5. Switch**

```sh
sudo nginx -t && sudo systemctl restart nginx
```

Use `restart`, not `reload`: port 443 changes owner from the `http` to the `stream` module, and a restart avoids a clash. Your other sites are unavailable for a few seconds.

**6. Check**

```sh
curl -sSI https://pantoffel.app/ | head -3          # served by Caddy
curl -sSI https://een-van-je-andere-sites.nl/ | head -3
sudo tail -n 3 /var/log/nginx/access.log           # visitor addresses, not 127.0.0.1
```

**Back out:** `sudo rm -r /etc/nginx && sudo cp -a /etc/nginx.bak-<date> /etc/nginx && sudo systemctl restart nginx`.

**Known cost:** HTTP/3 does not pass through.

**Upgrading from the version with a hop on 8446:**

1. Pull the new version, set `TRUSTED_PROXY` in `.env` and recreate Caddy (`up -d --force-recreate caddy`).
2. Only then edit the installed `/etc/nginx/stream.d/closeknit.conf`: point `upstream closeknit` to `127.0.0.1:18443` and delete the `server` block on 8446. Do not copy the file over it if you added routes of your own. Then `sudo nginx -t && sudo systemctl reload nginx`.

In the other order Caddy refuses the connections. To go back to an older version, restore the hop on 8446 in nginx first.

## Troubleshooting the certificate

First check that the image really contains the plugin you expect, since an interrupted build leaves the old image running:

```sh
sudo docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T caddy caddy build-info | grep caddy-dns
```

Then check that the domain's nameservers are where your token works (`resolvectl query --type=NS pantoffel.app`). A record created at the wrong DNS host is never seen by Let's Encrypt, and Caddy then times out waiting for it.

For Hetzner DNS, if Caddy logs `adding temporary record for zone` errors, `deploy/dns-probe` reproduces what Caddy's DNS plugin does and prints every request and response to the Hetzner API, with the token removed. It adds and deletes one TXT record, `_ck-probe`, per zone.

```sh
cd /opt/closeknit
export HETZNER_API_TOKEN=$(sudo grep '^DNS_API_TOKEN=' .env | cut -d= -f2-)
sudo -E docker run --rm -e HETZNER_API_TOKEN -v $PWD/deploy/dns-probe:/p -w /p caddy:2-builder \
  go run . pantoffel.app. closeknit.nl. > /tmp/dns-probe.txt 2>&1
unset HETZNER_API_TOKEN
grep -E '^(=====|POST|GET|DELETE|HTTP/|Content-Type|<)' /tmp/dns-probe.txt
```

Add `-burst` instead of the zone names to fire the calls in parallel, the way Caddy does when it requests several certificates at once.

## Another DNS provider

The wildcard certificate needs a DNS provider that Caddy has a plugin for ([list](https://github.com/caddy-dns)). To switch:

- **Infomaniak or Hetzner:** set `DNS_PROVIDER` and `DNS_API_TOKEN` in `.env` and recreate Caddy (`up -d --force-recreate caddy`). Both plugins are already in the image.
- **Another provider:** add its module to `DNS_PLUGINS` in `deploy/Caddy.Dockerfile` and rebuild. If it takes a single token argument, `DNS_PROVIDER` and `DNS_API_TOKEN` are enough; otherwise adjust the `dns` lines in `deploy/Caddyfile`.

Building Caddy compiles it from source and takes several minutes on a small server; the output stays on the `go build` line meanwhile. Run it in the background so a closed terminal does not stop it:

```sh
nohup sudo docker compose -f docker-compose.yml -f docker-compose.prod.yml build caddy > /tmp/caddy-build.log 2>&1 &
```

Prefer a provider under European jurisdiction, in line with the sovereignty principles of the project.

## Self-hosting under your own domain

Replace `pantoffel.app` in the first site block, and the old names in the second, in `deploy/Caddyfile` and `ORIGIN` in `.env` with your own domain. You can drop the second site block. If you only need one group and no subdomains, use the base `docker-compose.yml` behind a reverse proxy you already run.

## Known limits (to be fixed in later milestones)

- **One fixed origin.** `ORIGIN` is set to `https://pantoffel.app`, so forms on group subdomains would be refused by SvelteKit's CSRF check. M2 switches the app to read the host from the proxy headers (`HOST_HEADER`, `PROTOCOL_HEADER`) and checks it against the group list, which is needed anyway for routing per group.
- **No outgoing e-mail yet.** Magic links need an SMTP server (M1) and SPF, DKIM and DMARC records on the domain.
- **`robots.txt` disallows all crawlers.** Open it up for the landing page when the project goes public.
- **Single server.** One machine with one database. That is deliberate for the pilot; the app keeps no state outside PostgreSQL, so adding web instances later is possible.
