# Contributing Guide

Thank you for contributing to EduMentor!

## Quality Gates
To ensure we maintain a high standard of code quality, we use the following quality gates:
- **Husky pre-commit hooks**: Automatically format code and run the linter before allowing a commit.
- **GitHub Actions (CI)**:
  1. Runs `eslint` and `oxlint`.
  2. Executes backend and frontend tests.
  3. Verifies that test coverage remains above 90%.
  4. Scans for security vulnerabilities using Trivy.

## Workflow
1. Create a feature branch from `develop`.
2. Write the code along with its accompanying tests.
3. Verify tests pass locally: `npm run coverage` (in both `frontend` and `backend`).
4. Commit changes (Husky will automatically run formatters).
5. Open a Pull Request against `develop`.

## Commit Message Guidelines
We follow Conventional Commits:
- `feat:` for new features.
- `fix:` for bug fixes.
- `test:` for adding/updating tests.
- `docs:` for documentation updates.
- `chore:` for updating build tasks, package manager configs, etc.
