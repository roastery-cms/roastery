# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.1] - 2026-04-24

### Added

#### Composition

- `bootstrap(open)` function in `src/bootstrap.ts` wiring the full `@roastery/barista` application: env validation, error handler, response mapper, cache, persistence adapters, authentication, domain routes, and OpenAPI documentation
- Environment composition through `baristaEnv` aggregating `CacheEnvDependenciesDTO`, `AuthEnvDependenciesDTO`, `ModelsDependenciesDTO`, `ModelsTypeDependenciesDTO`, `PostDependenciesDTO`, `PostContentDependenciesDTO`, `PostTagDependenciesDTO`, and `PostTypeDependenciesDTO`
- Cache plugin wired via `@roastery-adapters/cache`, selecting the provider from `CACHE_PROVIDER` and `REDIS_URL`
- Conditional persistence layer: when `DATABASE_URL` is set and `DATABASE_PROVIDER === "PRISMA"`, the bootstrap mounts `@roastery-adapters/models` and `@roastery-adapters/post`, builds Prisma-backed repositories for `Models`, `ModelsType`, `Post`, `PostContent`, `PostTag`, and `PostType`, and otherwise falls back to in-memory repositories
- Consumer-facing repository wiring that switches between `API` and `MEMORY` targets based on the presence of `MODELS_TYPE_BASE_URL`, `POST_BASE_URL`, `POST_TAG_BASE_URL`, and `POST_TYPE_BASE_URL`, with `http://localhost:${PORT}` as the default base URL
- Authentication pipeline via `GetAccessController` from `@roastery-capsules/auth`, receiving `AUTH_EMAIL`, `AUTH_PASSWORD`, `CACHE_PROVIDER`, `JWT_SECRET`, and `REDIS_URL`
- Route registration for every capsule: `ModelsTypeRoutes`, `ModelsRoutes`, `PostTagRoutes`, `PostTypeRoutes`, `PostRoutes`, and `PostContentRoutes`, each receiving its corresponding repositories and cache/JWT configuration
- `UnknownException` guards after the persistence branch to fail fast if any repository was not assigned
- `src/index.ts` entry point calling `await bootstrap(true)` to start listening on the configured port

#### API documentation

- `baristaApiDocs` mounted in `DEVELOPMENT`, exposing OpenAPI metadata (`title: "Roastery"`, version `1.0`, contact, and description) at the server root
- Swagger tag registration for `BaristaAuthTags`, `ModelsTypeTags`, `ModelsTags`, `PostTypeTags`, `PostTagTags`, `PostTags`, and `PostContentTags`

#### Infrastructure

- Multi-stage `Dockerfile` based on `oven/bun:1.3`, splitting `deps` (frozen lockfile install) and `runtime` (source + generated Prisma schemas), exposing port `8080`
- `docker/entrypoint.sh` running `prisma migrate deploy` against both `prisma/models` and `prisma/post` schemas before executing the app
- `docker/prisma.config.ts` shared config reused by both Prisma schemas, reading `DATABASE_URL` from the environment
- `docker-compose.yml` orchestrating three services:
    - `postgres` (bitnami/postgresql) with healthcheck via `pg_isready` and named volume `postgres_data`
    - `redis` (bitnami/redis) with healthcheck via `redis-cli ping` and named volume `redis_data`
    - `app` built from the local `Dockerfile`, depending on healthy `postgres` and `redis`, wired with `DATABASE_URL` and `REDIS_URL`, and exposing `${PORT:-8080}`
- `.dockerignore` excluding local artefacts from the build context
- Git submodules under `adapters/`:
    - `adapters/models` → `git@github.com:roastery-cms/adapters-models.git`
    - `adapters/post` → `git@github.com:roastery-cms/adapters-post.git`

#### Tooling

- `package.json` declaring the dependency graph for every `@roastery-adapters/*`, `@roastery-capsules/*`, and `@roastery/*` package consumed by the bootstrap
- Scripts:
    - `start` — `docker compose up -d --build`
    - `start:dev` — `bun --watch run src/index.ts`
- `tsconfig.json` configured for Bun (ESNext target, bundler resolution, `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `verbatimModuleSyntax`)
- `biome.json` enabling linter and formatter (tab indentation, double quotes) scoped to `src/**` and excluding `adapters`, with VCS integration and `organizeImports` on save
- `mise.toml` pinning Bun to `latest`
- `.env` template covering Postgres, Redis, JWT, auth credentials, and provider toggles (`DATABASE_PROVIDER`, `CACHE_PROVIDER`)
- Project `README.md` covering stack, layout, setup, run modes, environment variables, migrations, and scripts
