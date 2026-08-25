# Deployment Guide

This guide covers deploying the EduMentor platform.

## Prerequisites
- Docker & Docker Compose installed
- Node.js 18+ (for local development)
- MongoDB instance (or Docker container)
- Redis instance (or Docker container)

## Environment Setup
Run the setup script to copy environment templates:
```bash
./scripts/setup-env.sh
```
Update `.env` files in `backend/` and `frontend/` with appropriate secrets.

## Production Deployment (Docker Compose)
To start the production stack:
```bash
./scripts/start-prod.sh
```
This runs `docker-compose -f docker-compose.yml up -d --build`.

## Staging Deployment
Staging is automatically deployed via GitHub Actions when pushing to the `develop` branch.
