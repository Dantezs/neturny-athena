# Local PostgreSQL development database

This setup is for local development only. It is **not production
configuration** and its default credentials are deliberately development-only.
Do not expose it to a network or use these credentials for real data.

## Prerequisites

- Docker Engine and the Docker Compose v2 plugin (`docker compose`).
- A free local TCP port, defaulting to `5432`.

## Start and stop

From the repository root, start PostgreSQL in the background:

```sh
docker compose --env-file /dev/null up -d postgres
```

The explicit `/dev/null` prevents Compose's implicit project `.env` lookup;
Compose uses the exported shell variables below or the development defaults
from `docker-compose.yml`. To use different local values, export them before
running Compose:

```sh
export ATHENA_DB_PORT=5433
export ATHENA_DB_NAME=athena_dev
export ATHENA_DB_USER=athena_dev
export ATHENA_DB_PASSWORD=athena_dev_password
```

Check readiness with `docker compose --env-file /dev/null ps`. Stop the service
without deleting its data using:

```sh
docker compose --env-file /dev/null stop postgres
```

Or stop and remove the container/network (the named database volume remains):

```sh
docker compose --env-file /dev/null down
```

## Connection string

The default Prisma-compatible `DATABASE_URL` is:

```text
postgresql://athena_dev:athena_dev_password@127.0.0.1:5432/athena_dev?schema=public
```

If you changed any `ATHENA_DB_*` values, update the corresponding URL
components. URL-encode username/password characters that have special meaning
in a URL. The PostgreSQL port is bound only to `127.0.0.1`, not all host
interfaces.

## Persistence, backups, and restore

Database files live in the named Docker volume `athena-postgres-data` and
survive container recreation and `docker compose down`. For a logical backup,
while the service is running:

```sh
docker compose --env-file /dev/null exec -T postgres \
  pg_dump -U athena_dev -d athena_dev -Fc > athena_dev.dump
```

Keep backups somewhere safe and verify them before relying on them. Restore
only into the intended local development database; `pg_restore --clean` can
drop existing objects, so do not use it against valuable data. For example,
restore into an empty development database with:

```sh
cat athena_dev.dump | docker compose --env-file /dev/null exec -T postgres \
  pg_restore -U athena_dev -d athena_dev --no-owner
```

**Warning:** `docker compose down -v` destroys the named volume and all
database data in it. Do not run it unless that data is intentionally
disposable and backed up as needed.
