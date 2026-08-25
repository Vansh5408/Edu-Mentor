# CI/CD Pipeline

Our GitHub Actions workflows automate testing and deployment.

## Workflows
1. **CI Pipeline** (`ci.yml`):
   - Triggers on PRs to `main` and `develop`.
   - Runs linting, backend/frontend tests.
   - Runs Trivy vulnerability scans on dependencies.

2. **CD Staging** (`cd-staging.yml`):
   - Triggers on push to `develop`.
   - Builds Docker images and pushes to registry with `:staging` tag.
   - Updates Kubernetes staging cluster.

3. **CD Production** (`cd-production.yml`):
   - Triggers on GitHub Releases (`published`).
   - Builds images with `:latest` tag.
   - Deploys to Production Kubernetes cluster.
