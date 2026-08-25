# Docker Guide

## Dockerfiles
- `docker/frontend.Dockerfile`: Multi-stage build (Node builder -> Nginx alpine).
- `docker/backend.Dockerfile`: Node alpine image running under a non-root `edumentor` user.

## Compose Profiles
- **Production** (`docker-compose.yml`): Runs the full stack (Frontend, Backend, Mongo, Redis).
- **Development** (`docker-compose.dev.yml`): Mounts local volumes for hot-reloading.
- **Testing** (`docker-compose.test.yml`): Ephemeral database for unit/integration tests.

## Common Commands
```bash
# Start dev environment
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose logs -f backend

# Rebuild images
docker-compose build --no-cache
```
