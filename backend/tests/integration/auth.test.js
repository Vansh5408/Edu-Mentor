const request = require('supertest');
const app = require('../../app');
const userFactory = require('../factories/userFactory');
const Student = require('../../models/Student/Student');

describe('Auth API Integration', () => {
  it('should register a new student successfully', async () => {
    const userData = userFactory.build();
    
    const res = await request(app)
      .post('/api/v1/auth/register/student')
      .send(userData);
      
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('data');
    expect(res.body.data).toHaveProperty('userId');
  });

  it('should login an existing user', async () => {
    const userData = userFactory.build({ email: 'login@example.com', password: 'Password123!' });
    await request(app).post('/api/v1/auth/register/student').send(userData);
    await Student.findOneAndUpdate({ email: 'login@example.com' }, { emailVerified: true });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'login@example.com', password: 'Password123!', role: 'Student' });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('user');
  });
});
