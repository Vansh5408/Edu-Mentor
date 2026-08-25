module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['./tests/setup.js'],
  testMatch: ['**/__tests__/**/*.test.js', '**/?(*.)+(spec|test).js'],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/tests/',
    '/config/',
    '/logs/'
  ],
  coverageThreshold: {
    global: {
      branches: 80, 
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  testTimeout: 30000
};
