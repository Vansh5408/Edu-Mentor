const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../app');
const userFactory = require('../factories/userFactory');
const Student = require('../../models/Student/Student');
const Teacher = require('../../models/Teacher/Teacher');
const Admin = require('../../models/Admin/Admin');
const RefreshToken = require('../../models/Tokens/RefreshToken');
const EmailVerificationToken = require('../../models/Tokens/EmailVerificationToken');
const PasswordResetToken = require('../../models/Tokens/PasswordResetToken');
const AdminAuditLog = require('../../models/Admin/AuditLog');
const SecurityAuditLog = require('../../models/Security/AuditLog');
const Course = require('../../models/Course/Course');
const {
  hashToken,
  getJwtSecret,
  getRefreshSecret,
  signRefreshToken
} = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');
const { requirePermission } = require('../../middlewares/permissionMiddleware');

const createVerifiedStudent = async (overrides = {}) => {
  const data = userFactory.build(overrides);
  const student = await Student.create({
    ...data,
    role: 'Student',
    emailVerified: true,
    status: 'Active'
  });
  return { student, password: data.password, email: data.email };
};

const createVerifiedTeacher = async (overrides = {}) => {
  const data = userFactory.buildTeacher(overrides);
  const teacher = await Teacher.create({
    ...data,
    role: 'Teacher',
    emailVerified: true,
    status: 'Active'
  });
  return { teacher, password: data.password, email: data.email };
};

const createAdmin = async (overrides = {}) => {
  const data = userFactory.buildAdmin(overrides);
  const admin = await Admin.create(data);
  return { admin, password: data.password, email: data.email };
};

const loginAs = async (email, password, role) => {
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send(role ? { email, password, role } : { email, password });
  return res;
};

describe('Auth & RBAC Integration Suite', () => {
  describe('Registration & bcryptjs password hashing', () => {
    it('registers a student, hashes password with bcrypt (>=10 rounds), and strips password from responses and default queries', async () => {
      const userData = userFactory.build({
        email: 'bcrypt-student@example.com',
        password: 'Strong#Pass123',
        status: 'Suspended',
        emailVerified: true,
        permissions: ['MANAGE_SYSTEM']
      });

      const res = await request(app)
        .post('/api/v1/auth/register/student')
        .send(userData);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('userId');
      expect(res.body.data.user).not.toHaveProperty('password');
      // Mass assignment blocked
      expect(res.body.data.user.status).toBe('Active');
      expect(res.body.data.user.emailVerified).toBe(false);
      expect(res.body.data.user.role).toBe('Student');

      const defaultDoc = await Student.findById(res.body.data.userId);
      expect(defaultDoc.password).toBeUndefined();
      expect(defaultDoc.toJSON().password).toBeUndefined();

      const withPassword = await Student.findById(res.body.data.userId).select('+password');
      expect(withPassword.password).not.toBe(userData.password);
      expect(withPassword.password).toMatch(/^\$2[aby]\$(1[0-9]|[2-9][0-9])\$.{53}$/);
      expect(await bcrypt.compare(userData.password, withPassword.password)).toBe(true);
    });

    it('registers a teacher supporting experienceYears alias and syncs name', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register/teacher')
        .send({
          fullName: 'Anita Sharma',
          email: 'anita.teacher@example.com',
          password: 'Password123!',
          qualification: 'M.Sc. Math',
          experienceYears: 7
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.user.role).toBe('Teacher');
      expect(res.body.data.user.name).toBe('Anita Sharma');
      expect(res.body.data.user.experience).toBe(7);
      expect(res.body.data.user).not.toHaveProperty('password');

      const saved = await Teacher.findOne({ email: 'anita.teacher@example.com' }).select('+password');
      expect(await bcrypt.compare('Password123!', saved.password)).toBe(true);
    });

    it('supports generic POST /register for student/teacher (case-insensitive) and blocks admin self-registration', async () => {
      const studentRes = await request(app)
        .post('/api/v1/auth/register')
        .send(userFactory.build({ role: 'student', email: 'gen-student@example.com' }));
      expect(studentRes.statusCode).toBe(201);
      expect(studentRes.body.data.user.role).toBe('Student');

      const teacherRes = await request(app)
        .post('/api/v1/auth/register')
        .send(userFactory.buildTeacher({ role: 'teacher', email: 'gen-teacher@example.com' }));
      expect(teacherRes.statusCode).toBe(201);
      expect(teacherRes.body.data.user.role).toBe('Teacher');

      for (const blockedRole of ['admin', 'Admin', 'SUPERADMIN', 'super-admin', 'Institute Owner']) {
        const res = await request(app)
          .post('/api/v1/auth/register')
          .send(userFactory.build({ role: blockedRole, email: `blocked-${Date.now()}@example.com` }));
        expect(res.statusCode).toBe(403);
        expect(res.body.success).toBe(false);
      }

      const directAdminRes = await request(app)
        .post('/api/v1/auth/register/admin')
        .send(userFactory.buildAdmin({ email: 'hacker@example.com' }));
      expect(directAdminRes.statusCode).toBe(403);
      expect(await Admin.countDocuments()).toBe(0);
    });
  });

  describe('Email verification', () => {
    it('blocks login until email verified, stores hashed token, and verifies via GET/POST', async () => {
      const userData = userFactory.build({ email: 'verify@example.com' });
      const regRes = await request(app).post('/api/v1/auth/register/student').send(userData);
      expect(regRes.statusCode).toBe(201);

      const unverifiedLogin = await loginAs(userData.email, userData.password, 'student');
      expect(unverifiedLogin.statusCode).toBe(403);

      const rawToken = crypto.randomBytes(32).toString('hex');
      await EmailVerificationToken.deleteMany({});
      await EmailVerificationToken.create({
        token: hashToken(rawToken),
        user: regRes.body.data.userId,
        userModel: 'Student',
        expiresAt: new Date(Date.now() + 60 * 60 * 1000)
      });

      const verifyRes = await request(app).get(`/api/v1/auth/verify-email?token=${rawToken}`);
      expect(verifyRes.statusCode).toBe(200);

      const verifiedLogin = await loginAs(userData.email, userData.password, 'student');
      expect(verifiedLogin.statusCode).toBe(200);
      expect(verifiedLogin.body.data.accessToken).toBeTruthy();

      // Reused token rejected
      const replayRes = await request(app).post('/api/v1/auth/verify-email').send({ token: rawToken });
      expect(replayRes.statusCode).toBe(400);
    });

    it('rejects expired email verification tokens', async () => {
      const { student } = await createVerifiedStudent({ emailVerified: false });
      const rawToken = crypto.randomBytes(32).toString('hex');
      await EmailVerificationToken.create({
        token: hashToken(rawToken),
        user: student._id,
        userModel: 'Student',
        expiresAt: new Date(Date.now() - 1000)
      });

      const res = await request(app).get(`/api/v1/auth/verify-email?token=${rawToken}`);
      expect(res.statusCode).toBe(400);
    });
  });

  describe('Login, JWT /me, refresh rotation, logout & lockout', () => {
    it('logs in with valid credentials (explicit/omitted role), sets httpOnly cookies, and serves /me', async () => {
      const { email, password } = await createVerifiedStudent({ email: 'jwtme@example.com' });

      const loginRes = await loginAs(email, password);
      expect(loginRes.statusCode).toBe(200);
      expect(loginRes.body.success).toBe(true);
      expect(loginRes.body.data.user).not.toHaveProperty('password');
      expect(loginRes.body.data.user.role).toBe('Student');
      expect(loginRes.body.data).not.toHaveProperty('refreshToken');

      const cookies = loginRes.headers['set-cookie'];
      expect(cookies.some((c) => c.startsWith('refreshToken=') && c.includes('HttpOnly') && c.includes('SameSite=Strict'))).toBe(true);

      const { accessToken } = loginRes.body.data;

      // Bearer token auth
      const meBearer = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`);
      expect(meBearer.statusCode).toBe(200);
      expect(meBearer.body.data.user.email).toBe('jwtme@example.com');
      expect(meBearer.body.data.user).not.toHaveProperty('password');

      // Cookie auth
      const meCookie = await request(app)
        .get('/api/v1/auth/me')
        .set('Cookie', cookies);
      expect(meCookie.statusCode).toBe(200);

      // No token -> 401
      const noToken = await request(app).get('/api/v1/auth/me');
      expect(noToken.statusCode).toBe(401);

      // Wrong secret -> 401
      const forged = jwt.sign({ id: meBearer.body.data.user._id, role: 'Student', type: 'access' }, 'wrong-secret', {
        algorithm: 'HS256'
      });
      const forgedRes = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${forged}`);
      expect(forgedRes.statusCode).toBe(401);

      // Refresh token replayed as access token -> 401
      const refreshLike = signRefreshToken({ _id: meBearer.body.data.user._id, role: 'Student' });
      const replayAccess = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${refreshLike}`);
      expect(replayAccess.statusCode).toBe(401);

      // Stored refresh token in MongoDB is SHA-256 hashed (not raw JWT)
      const refreshCookiePair = cookies.find((c) => c.startsWith('refreshToken=')).split(';')[0];
      const rawRefresh = decodeURIComponent(refreshCookiePair.split('=')[1]);
      const storedTokens = await RefreshToken.find({});
      expect(storedTokens).toHaveLength(1);
      expect(storedTokens[0].token).not.toBe(rawRefresh);
      expect(storedTokens[0].token).toBe(hashToken(rawRefresh));
    });

    it('rejects invalid credentials and locks account after 5 failed attempts', async () => {
      const { email } = await createVerifiedStudent({ email: 'lockout@example.com' });

      for (let i = 0; i < 5; i += 1) {
        const res = await loginAs(email, 'WrongPass123!', 'Student');
        expect(res.statusCode).toBe(401);
      }

      const locked = await loginAs(email, 'Password123!', 'Student');
      expect(locked.statusCode).toBe(423);
    });

    it('rotates refresh tokens on /refresh, rejects reuse, and invalidates tokens on /logout', async () => {
      const { email, password } = await createVerifiedStudent({ email: 'refresh@example.com' });
      const agent = request.agent(app);

      const loginRes = await agent.post('/api/v1/auth/login').send({ email, password, role: 'Student' });
      expect(loginRes.statusCode).toBe(200);
      const oldCookies = loginRes.headers['set-cookie'];

      const refreshRes = await agent.post('/api/v1/auth/refresh').send({});
      expect(refreshRes.statusCode).toBe(200);
      expect(refreshRes.body.data.accessToken).toBeTruthy();

      // Old refresh cookie cannot be reused
      const reuseRes = await request(app)
        .post('/api/v1/auth/refresh')
        .set('Cookie', oldCookies)
        .send({});
      expect(reuseRes.statusCode).toBe(401);

      // Logout invalidates current refresh token
      const logoutRes = await agent.post('/api/v1/auth/logout').send({});
      expect(logoutRes.statusCode).toBe(200);
      expect(await RefreshToken.countDocuments()).toBe(0);

      const afterLogoutRefresh = await agent.post('/api/v1/auth/refresh').send({});
      expect(afterLogoutRefresh.statusCode).toBe(401);
    });

    it('updates password with bcrypt hashing and revokes existing refresh tokens', async () => {
      const { student, email, password } = await createVerifiedStudent({ email: 'chgpass@example.com' });
      const agent = request.agent(app);
      const loginRes = await agent.post('/api/v1/auth/login').send({ email, password, role: 'Student' });
      const accessToken = loginRes.body.data.accessToken;

      const wrongOld = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ oldPassword: 'BadPassword1!', newPassword: 'NewPassword456!' });
      expect(wrongOld.statusCode).toBe(400);

      const okChange = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ oldPassword: password, newPassword: 'NewPassword456!' });
      expect(okChange.statusCode).toBe(200);
      expect(await RefreshToken.countDocuments({ user: student._id })).toBe(0);

      const oldLogin = await loginAs(email, password, 'Student');
      expect(oldLogin.statusCode).toBe(401);

      const newLogin = await loginAs(email, 'NewPassword456!', 'Student');
      expect(newLogin.statusCode).toBe(200);
    });

    it('handles forgot-password without user enumeration and resets password safely', async () => {
      const { student, email } = await createVerifiedStudent({ email: 'reset@example.com' });

      const unknownRes = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email: 'nobody@example.com', role: 'Student' });
      expect(unknownRes.statusCode).toBe(200);

      const knownRes = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email, role: 'Student' });
      expect(knownRes.statusCode).toBe(200);

      const rawResetToken = crypto.randomBytes(32).toString('hex');
      await PasswordResetToken.deleteMany({});
      await PasswordResetToken.create({
        token: hashToken(rawResetToken),
        user: student._id,
        userModel: 'Student',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000)
      });

      const resetRes = await request(app)
        .post('/api/v1/auth/reset-password')
        .send({ token: rawResetToken, newPassword: 'ResetPassword789!' });
      expect(resetRes.statusCode).toBe(200);

      const loginNew = await loginAs(email, 'ResetPassword789!', 'Student');
      expect(loginNew.statusCode).toBe(200);

      // Reused token fails
      const replay = await request(app)
        .post('/api/v1/auth/reset-password')
        .send({ token: rawResetToken, newPassword: 'AnotherPassword1!' });
      expect(replay.statusCode).toBe(400);
    });
  });

  describe('User profile & mass assignment protection', () => {
    it('updates allowed profile fields while blocking role/email/status/emailVerified escalation', async () => {
      const { student, email, password } = await createVerifiedStudent({ email: 'profile@example.com' });
      const loginRes = await loginAs(email, password, 'Student');
      const token = loginRes.body.data.accessToken;

      const updateRes = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({
          fullName: 'Updated Student',
          schoolName: 'Delhi Public School',
          class: '12',
          role: 'Admin',
          email: 'hacked@example.com',
          status: 'Suspended',
          emailVerified: false,
          permissions: ['MANAGE_SYSTEM']
        });

      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.body.data.fullName).toBe('Updated Student');
      expect(updateRes.body.data.name).toBe('Updated Student');
      expect(updateRes.body.data.schoolName).toBe('Delhi Public School');
      expect(updateRes.body.data.class).toBe('12');
      expect(updateRes.body.data.role).toBe('Student');
      expect(updateRes.body.data.email).toBe('profile@example.com');
      expect(updateRes.body.data.status).toBe('Active');
      expect(updateRes.body.data).not.toHaveProperty('password');

      const dbStudent = await Student.findById(student._id);
      expect(dbStudent.role).toBe('Student');
      expect(dbStudent.email).toBe('profile@example.com');
    });

    it('blocks admin self-deletion and soft-deletes student account revoking tokens', async () => {
      const { email: adminEmail, password: adminPass } = await createAdmin();
      const adminToken = (await loginAs(adminEmail, adminPass, 'Admin')).body.data.accessToken;
      const adminDel = await request(app)
        .delete('/api/v1/users/account')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminDel.statusCode).toBe(403);

      const { student, email, password } = await createVerifiedStudent();
      const token = (await loginAs(email, password, 'Student')).body.data.accessToken;
      const delRes = await request(app)
        .delete('/api/v1/users/account')
        .set('Authorization', `Bearer ${token}`);
      expect(delRes.statusCode).toBe(200);

      const dbDoc = await Student.findById(student._id);
      expect(dbDoc.status).toBe('Deleted');
      expect(await RefreshToken.countDocuments({ user: student._id })).toBe(0);

      // Existing JWT is immediately blocked
      const meAfterDel = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
      expect(meAfterDel.statusCode).toBe(403);
    });
  });

  describe('RBAC enforcement across Student, Teacher, Admin & IAM endpoints', () => {
    it('enforces 401/403 strictly on role-protected routes and supports real stats & admin management', async () => {
      const { student, email: sEmail, password: sPass } = await createVerifiedStudent({ email: 'rbac-student@example.com' });
      const { teacher, email: tEmail, password: tPass } = await createVerifiedTeacher({ email: 'rbac-teacher@example.com' });
      const { admin, email: aEmail, password: aPass } = await createAdmin({ email: 'rbac-admin@example.com' });

      const sToken = (await loginAs(sEmail, sPass, 'student')).body.data.accessToken;
      const tToken = (await loginAs(tEmail, tPass, 'teacher')).body.data.accessToken;
      const aToken = (await loginAs(aEmail, aPass, 'admin')).body.data.accessToken;

      // Seed a course owned by teacher (real teacherRef field)
      const course = await Course.create({
        title: 'CBSE Physics Class 10',
        description: 'Complete physics course',
        teacherRef: teacher._id,
        classRef: new mongoose.Types.ObjectId(),
        subjectRef: new mongoose.Types.ObjectId(),
        status: 'Draft'
      });

      // Unauthenticated -> 401
      expect((await request(app).get('/api/v1/admin/dashboard')).statusCode).toBe(401);
      expect((await request(app).get('/api/v1/teacher/dashboard')).statusCode).toBe(401);
      expect((await request(app).get('/api/v1/students/my-courses')).statusCode).toBe(401);
      expect((await request(app).get('/api/v1/iam/organizations')).statusCode).toBe(401);

      // Student RBAC
      expect((await request(app).get('/api/v1/students/my-courses').set('Authorization', `Bearer ${sToken}`)).statusCode).toBe(200);
      expect((await request(app).get('/api/v1/teacher/dashboard').set('Authorization', `Bearer ${sToken}`)).statusCode).toBe(403);
      expect((await request(app).get('/api/v1/teacher/students').set('Authorization', `Bearer ${sToken}`)).statusCode).toBe(403);
      expect((await request(app).get('/api/v1/admin/dashboard').set('Authorization', `Bearer ${sToken}`)).statusCode).toBe(403);
      expect((await request(app).get('/api/v1/admin/users').set('Authorization', `Bearer ${sToken}`)).statusCode).toBe(403);
      expect((await request(app).get('/api/v1/iam/organizations').set('Authorization', `Bearer ${sToken}`)).statusCode).toBe(403);

      // Teacher RBAC + real stats
      expect((await request(app).get('/api/v1/students/my-courses').set('Authorization', `Bearer ${tToken}`)).statusCode).toBe(403);
      expect((await request(app).get('/api/v1/admin/dashboard').set('Authorization', `Bearer ${tToken}`)).statusCode).toBe(403);
      expect((await request(app).get('/api/v1/iam/organizations').set('Authorization', `Bearer ${tToken}`)).statusCode).toBe(403);

      const tDash = await request(app).get('/api/v1/teacher/dashboard').set('Authorization', `Bearer ${tToken}`);
      expect(tDash.statusCode).toBe(200);
      expect(tDash.body.data.totalCourses).toBe(1);
      expect(tDash.body.data.draftCourses).toBe(1);
      expect(tDash.body.data.totalLessons).toBe(0);
      expect(tDash.body.data.averageStudentScore).toBe(0);

      // Admin RBAC + real stats
      expect((await request(app).get('/api/v1/students/my-courses').set('Authorization', `Bearer ${aToken}`)).statusCode).toBe(403);
      expect((await request(app).get('/api/v1/iam/organizations').set('Authorization', `Bearer ${aToken}`)).statusCode).toBe(200);

      const aDash = await request(app).get('/api/v1/admin/dashboard').set('Authorization', `Bearer ${aToken}`);
      expect(aDash.statusCode).toBe(200);
      expect(aDash.body.data.totalStudents).toBe(1);
      expect(aDash.body.data.totalTeachers).toBe(1);
      expect(aDash.body.data.totalAdmins).toBe(1);
      expect(aDash.body.data.totalCourses).toBe(1);
      expect(aDash.body.data.dailyActiveUsers).toBeGreaterThanOrEqual(2);

      // Admin user list (case-insensitive filter, no password, name present)
      const listRes = await request(app)
        .get('/api/v1/admin/users?role=teacher')
        .set('Authorization', `Bearer ${aToken}`);
      expect(listRes.statusCode).toBe(200);
      expect(listRes.body.data).toHaveLength(1);
      expect(listRes.body.data[0].name).toBeTruthy();
      expect(listRes.body.data[0]).not.toHaveProperty('password');

      // Pending courses & approve course
      const pendingRes = await request(app).get('/api/v1/admin/courses/pending').set('Authorization', `Bearer ${aToken}`);
      expect(pendingRes.statusCode).toBe(200);
      expect(pendingRes.body.data).toHaveLength(1);

      const approveRes = await request(app)
        .put(`/api/v1/admin/courses/${course._id}/approve`)
        .set('Authorization', `Bearer ${aToken}`);
      expect(approveRes.statusCode).toBe(200);
      expect(approveRes.body.data.status).toBe('Published');
      expect(approveRes.body.data.published).toBe(true);

      // Self-suspend & self-demotion blocked
      expect((await request(app).put(`/api/v1/admin/users/${admin._id}/suspend`).set('Authorization', `Bearer ${aToken}`)).statusCode).toBe(400);
      expect((await request(app).put(`/api/v1/admin/users/${admin._id}/role`).set('Authorization', `Bearer ${aToken}`).send({ role: 'Student' })).statusCode).toBe(400);

      // Suspend & activate user (password never returned, tokens revoked)
      const suspendRes = await request(app)
        .put(`/api/v1/admin/users/${student._id}/suspend`)
        .set('Authorization', `Bearer ${aToken}`);
      expect(suspendRes.statusCode).toBe(200);
      expect(suspendRes.body.data.status).toBe('Suspended');
      expect(suspendRes.body.data).not.toHaveProperty('password');
      expect((await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${sToken}`)).statusCode).toBe(403);

      const activateRes = await request(app)
        .put(`/api/v1/admin/users/${student._id}/activate`)
        .set('Authorization', `Bearer ${aToken}`);
      expect(activateRes.statusCode).toBe(200);
      expect(activateRes.body.data.status).toBe('Active');
      expect(activateRes.body.data).not.toHaveProperty('password');

      // Role migration Student -> Teacher preserves _id & password hash (no double-hash!)
      const roleRes = await request(app)
        .put(`/api/v1/admin/users/${student._id}/role`)
        .set('Authorization', `Bearer ${aToken}`)
        .send({ role: 'teacher' });
      expect(roleRes.statusCode).toBe(200);
      expect(roleRes.body.data.role).toBe('Teacher');
      expect(roleRes.body.data._id).toBe(student._id.toString());
      expect(roleRes.body.data).not.toHaveProperty('password');
      expect(await Student.findById(student._id)).toBeNull();

      const migratedLogin = await loginAs(sEmail, sPass, 'Teacher');
      expect(migratedLogin.statusCode).toBe(200);
      expect(migratedLogin.body.data.user.role).toBe('Teacher');

      // Audit logs populated cleanly & AdminAuditLog !== SecurityAuditLog
      const logsRes = await request(app).get('/api/v1/admin/audit-logs').set('Authorization', `Bearer ${aToken}`);
      expect(logsRes.statusCode).toBe(200);
      expect(logsRes.body.data.length).toBeGreaterThanOrEqual(4);
      expect(logsRes.body.data[0].adminId.email).toBe(aEmail);
      expect(AdminAuditLog.modelName).toBe('AuditLog');
      expect(SecurityAuditLog.modelName).toBe('SecurityAuditLog');
    });

    it('normalizes role aliases in roleMiddleware and guards missing req.user in permissionMiddleware', async () => {
      const calls = [];
      const makeNext = () => (err) => calls.push(err || 'ok');

      roleMiddleware('admin', 'super-admin')({ user: { role: 'Admin' } }, {}, makeNext());
      roleMiddleware('admin', 'super-admin')({ user: { role: 'superadmin' } }, {}, makeNext());
      roleMiddleware('admin', 'super-admin')({ user: { role: 'Student' } }, {}, makeNext());
      expect(calls[0]).toBe('ok');
      expect(calls[1]).toBe('ok');
      expect(calls[2].statusCode).toBe(403);

      let permErr;
      await requirePermission('userManagement', 'Read')({}, {}, (err) => { permErr = err; });
      expect(permErr.statusCode).toBe(401);

      expect(getJwtSecret()).not.toBe('supersecret');
      expect(getRefreshSecret()).not.toBe(getJwtSecret());
    });
  });
});
