# Testing Guide

## Architecture Overview
EduMentor utilizes a multi-layered testing architecture to ensure high quality and zero regressions.
- **Frontend**: Vitest + React Testing Library for component testing. MSW intercepts network requests.
- **Backend**: Jest + Supertest for API and integration testing. `mongodb-memory-server` spins up an isolated database per test suite.
- **Performance**: k6 scripts in `performance/k6` for load testing.

## Code Coverage Strategy
We strictly enforce a **90% code coverage** minimum across branches, statements, and functions.
- The CI pipeline (`.github/workflows/ci.yml`) will fail if the coverage drops below this threshold.
- Developers must write tests for any new features or bug fixes.

## Running Tests Locally

### Frontend
```bash
cd frontend
npm run test           # Run tests
npm run coverage       # Generate coverage report
```

### Backend
```bash
cd backend
npm run test           # Run tests
npm run test:coverage  # Generate coverage report
```

## Mocking Strategy
- **API Mocks**: MSW (Mock Service Worker) intercepts frontend Axios calls and returns JSON fixtures.
- **Database Mocks**: The backend uses an in-memory MongoDB instance to completely isolate database states from the real development/production database. Factories (`userFactory.js`) generate dummy data.
- **Payment & 3rd Party**: Stripe and Cloudinary calls are mocked using Jest's `jest.mock()`.
