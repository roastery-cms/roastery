# Roastery

RESTful API of the **Roastery CMS** — a microservice that exposes content
resources (`Post`, `PostContent`, `PostTag`, `PostType`) and dynamic
modeling resources (`Models`, `ModelsType`), with JWT authentication,
Redis-backed cache, and Postgres persistence through Prisma.

Built on top of [Bun](https://bun.com) and the in-house
[`@roastery/barista`](https://www.npmjs.com/package/@roastery/barista)
framework.

---

## Stack

- **Runtime:** Bun `1.3+`
- **Framework:** `@roastery/barista` (with capsules for env, auth, error handler, response mapper, and API docs)
- **Database:** PostgreSQL (Prisma)
- **Cache:** Redis (or in-memory, depending on `CACHE_PROVIDER`)
- **Lint/Format:** Biome
- **Containers:** Docker + Docker Compose
- **Toolchain:** [mise](https://mise.jdx.dev/) (pins the Bun version)

## Repository layout

```
.
├── adapters/               # Prisma adapters (git submodules)
│   ├── models/             # git@github.com:roastery-cms/adapters-models
│   └── post/               # git@github.com:roastery-cms/adapters-post
├── docker/
│   ├── entrypoint.sh       # applies migrations before starting the app
│   └── prisma.config.ts    # Prisma config reused by both schemas
├── src/
│   ├── bootstrap.ts        # app composition (plugins, repos, routes, docs)
│   └── index.ts            # dev/prod entrypoint
├── Dockerfile
├── docker-compose.yml      # postgres + redis + app
├── biome.json
├── tsconfig.json
├── mise.toml
└── package.json
```

## Prerequisites

- [Bun](https://bun.com) `1.3+` (or run `mise install` at the repo root)
- [Docker](https://www.docker.com/) and Docker Compose (to bring up the
  full stack)
- SSH access to GitHub to clone the private submodules under `adapters/`

## Setup

Clone the repository **with submodules**:

```bash
git clone --recurse-submodules git@github.com:roastery-cms/roastery.git
cd roastery
```

If you already cloned without `--recurse-submodules`:

```bash
git submodule update --init --recursive
```

Install dependencies:

```bash
bun install
```

Copy the sample `.env` and adjust the values as needed (see
[Environment variables](#environment-variables)).

## Running

### Full stack via Docker Compose (recommended)

Brings up Postgres, Redis, and the API (Prisma migrations are applied
automatically by `entrypoint.sh`):

```bash
bun run start
# equivalent to: docker compose up -d --build
```

The API will be available at `http://localhost:${PORT}` (default `8080`).

### Development mode (hot reload)

Requires a reachable Postgres and Redis — you can spin up just the
infrastructure with `docker compose up -d postgres redis`:

```bash
bun run start:dev
# equivalent to: bun --watch run src/index.ts
```

### In-memory mode

If `DATABASE_URL` is unset or `DATABASE_PROVIDER` is not `PRISMA`, the app
falls back to in-memory repositories — handy for quick tests without a
database.

## Environment variables

| Variable               | Required | Description                                                        |
| ---------------------- | :------: | ------------------------------------------------------------------ |
| `PORT`                 |    ✗     | HTTP port (default `8080`)                                         |
| `NODE_ENV`             |    ✗     | `DEVELOPMENT` enables the Swagger / API docs                       |
| `DATABASE_PROVIDER`    |    ✓     | `PRISMA` for Postgres; any other value falls back to memory        |
| `DATABASE_URL`         |    ✓\*   | Postgres connection string (\*required when `PRISMA`)              |
| `POSTGRESQL_USERNAME`  |    ✓     | Postgres user (used by Compose)                                    |
| `POSTGRESQL_PASSWORD`  |    ✓     | Postgres password (used by Compose)                                |
| `POSTGRESQL_DATABASE`  |    ✓     | Database name (used by Compose)                                    |
| `CACHE_PROVIDER`       |    ✓     | `REDIS` or `MEMORY`                                                |
| `REDIS_URL`            |    ✓\*   | e.g. `redis://localhost:6379` (\*required when `REDIS`)            |
| `JWT_SECRET`           |    ✓     | Secret used to sign tokens                                         |
| `AUTH_EMAIL`           |    ✓     | Admin user credential                                              |
| `AUTH_PASSWORD`        |    ✓     | Admin user credential                                              |
| `MODELS_TYPE_BASE_URL` |    ✗     | External base URL for `ModelsType` (otherwise uses local repo)     |
| `POST_BASE_URL`        |    ✗     | External base URL for `Post`                                       |
| `POST_TAG_BASE_URL`    |    ✗     | External base URL for `PostTag`                                    |
| `POST_TYPE_BASE_URL`   |    ✗     | External base URL for `PostType`                                   |

Bun loads `.env` automatically — no need for `dotenv`.

## API documentation

With `NODE_ENV=DEVELOPMENT`, the OpenAPI documentation is served by
`baristaApiDocs` at the server root (`http://localhost:${PORT}`) — it
includes the tags for authentication, `Models`, `ModelsType`, `Post`,
`PostType`, `PostTag`, and `PostContent`.

## Migrations

`docker/entrypoint.sh` runs `prisma migrate deploy` against both schemas
(`adapters/models/prisma` and `adapters/post/prisma`) before starting the
app. Outside Docker, run them manually from each adapter folder:

```bash
cd adapters/models && bunx prisma migrate deploy
cd adapters/post   && bunx prisma migrate deploy
```

## Scripts

| Script      | Description                                   |
| ----------- | --------------------------------------------- |
| `start`     | `docker compose up -d --build`                |
| `start:dev` | `bun --watch run src/index.ts` (hot reload)   |

## Code quality

Biome handles linting and formatting (tab indentation, double quotes):

```bash
bunx biome check .       # lint + format check
bunx biome check --write # apply fixes
```

## Author

Alan Reis — [hoyasumii.dev](https://hoyasumii.dev)
