const userFactory = {
  build: (overrides = {}) => ({
    name: 'TestUser',
    fullName: 'Test User',
    email: `testuser-${Date.now()}@example.com`,
    password: 'Password123!',
    role: 'student',
    ...overrides
  })
};

module.exports = userFactory;
