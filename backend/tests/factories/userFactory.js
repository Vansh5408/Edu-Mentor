let counter = 0;

const nextEmail = (prefix = 'testuser') => {
  counter += 1;
  return `${prefix}-${Date.now()}-${counter}@example.com`;
};

const userFactory = {
  build: (overrides = {}) => ({
    name: 'Test User',
    fullName: 'Test User',
    email: nextEmail('student'),
    password: 'Password123!',
    class: '10',
    ...overrides
  }),

  buildTeacher: (overrides = {}) => ({
    name: 'Test Teacher',
    fullName: 'Test Teacher',
    email: nextEmail('teacher'),
    password: 'Password123!',
    qualification: 'M.Sc. Physics',
    experience: 5,
    subjects: ['Physics'],
    ...overrides
  }),

  buildAdmin: (overrides = {}) => ({
    name: 'Test Admin',
    fullName: 'Test Admin',
    email: nextEmail('admin'),
    password: 'Password123!',
    role: 'Admin',
    emailVerified: true,
    status: 'Active',
    ...overrides
  })
};

module.exports = userFactory;
