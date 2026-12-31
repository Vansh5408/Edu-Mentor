const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../app');
const Tenant = require('../../models/Tenant');
const TenantSettings = require('../../models/TenantSettings');
const TenantTheme = require('../../models/TenantTheme');
const TenantSubscription = require('../../models/TenantSubscription');
const TenantDomain = require('../../models/TenantDomain');
const Admin = require('../../models/Admin/Admin');
const Student = require('../../models/Student/Student');
const { ensureDefaultTenant } = require('../../services/tenantService');
const userFactory = require('../factories/userFactory');

const createTenantBundle = async ({ slug, displayName, brandName, primaryColor, status = 'active' }) => {
  const tenant = await Tenant.create({
    organizationName: displayName,
    displayName,
    slug,
    email: `admin@${slug}.example.com`,
    status,
  });

  const settings = await TenantSettings.create({
    tenantId: tenant._id,
    brandName,
    language: 'en',
    timezone: 'UTC',
  });

  const theme = await TenantTheme.create({
    tenantId: tenant._id,
    primaryColor,
    secondaryColor: '#3b82f6',
  });

  const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const subscription = await TenantSubscription.create({
    tenantId: tenant._id,
    plan: 'Professional',
    expiryDate,
  });

  return { tenant, settings, theme, subscription };
};

const loginAs = async (email, password, role) =>
  request(app).post('/api/v1/auth/login').send({ email, password, role });

describe('Multi-tenant resolution & settings isolation', () => {
  it('initializes the default tenant idempotently without overwriting updates', async () => {
    const first = await ensureDefaultTenant();
    expect(first).toBeTruthy();
    expect(first.slug).toBe('default');
    expect(first.status).toBe('active');

    await TenantSettings.findOneAndUpdate(
      { tenantId: first._id },
      { brandName: 'Custom EduMentor', language: 'es' },
      { returnDocument: 'after' }
    );

    const second = await ensureDefaultTenant();
    expect(second._id.toString()).toBe(first._id.toString());
    expect(await Tenant.countDocuments({ slug: 'default' })).toBe(1);
    expect(await TenantSettings.countDocuments({ tenantId: first._id })).toBe(1);
    expect(await TenantTheme.countDocuments({ tenantId: first._id })).toBe(1);
    expect(await TenantSubscription.countDocuments({ tenantId: first._id })).toBe(1);

    const settings = await TenantSettings.findOne({ tenantId: first._id });
    expect(settings.brandName).toBe('Custom EduMentor');
    expect(settings.language).toBe('es');
  });

  it('returns default tenant settings on local/IP hosts when x-tenant-id is omitted', async () => {
    const defaultTenant = await ensureDefaultTenant();

    const res = await request(app).get('/api/v1/tenant/settings');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tenant._id).toBe(defaultTenant._id.toString());
    expect(res.body.data.settings.brandName).toBe(defaultTenant.displayName);
    expect(res.body.data.theme.primaryColor).toBe('#0f172a');
    expect(res.body.data.subscription.plan).toBe('Free Trial');
  });

  it('isolates tenants when x-tenant-id header is provided', async () => {
    const defaultTenant = await ensureDefaultTenant();
    const tenantB = await createTenantBundle({
      slug: 'tenant-b',
      displayName: 'Academy B',
      brandName: 'Academy B Brand',
      primaryColor: '#16a34a',
    });

    const resB = await request(app)
      .get('/api/v1/tenant/settings')
      .set('x-tenant-id', tenantB.tenant._id.toString());

    expect(resB.statusCode).toBe(200);
    expect(resB.body.data.tenant._id).toBe(tenantB.tenant._id.toString());
    expect(resB.body.data.settings.brandName).toBe('Academy B Brand');
    expect(resB.body.data.theme.primaryColor).toBe('#16a34a');

    const resDefault = await request(app).get('/api/v1/tenant/settings');
    expect(resDefault.statusCode).toBe(200);
    expect(resDefault.body.data.tenant._id).toBe(defaultTenant._id.toString());
    expect(resDefault.body.data.settings.brandName).toBe(defaultTenant.displayName);
  });

  it('rejects malformed, empty, nonexistent, and suspended x-tenant-id headers without falling back', async () => {
    await ensureDefaultTenant();
    const suspended = await createTenantBundle({
      slug: 'suspended-org',
      displayName: 'Suspended Org',
      brandName: 'Suspended Brand',
      primaryColor: '#ef4444',
      status: 'suspended',
    });

    const invalidRes = await request(app)
      .get('/api/v1/tenant/settings')
      .set('x-tenant-id', 'not-an-object-id');
    expect(invalidRes.statusCode).toBe(400);

    const emptyRes = await request(app)
      .get('/api/v1/tenant/settings')
      .set('x-tenant-id', '   ');
    expect(emptyRes.statusCode).toBe(400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app)
      .get('/api/v1/tenant/settings')
      .set('x-tenant-id', missingId);
    expect(notFoundRes.statusCode).toBe(404);
    expect(notFoundRes.body.message).toBe('Tenant not found');

    const suspendedRes = await request(app)
      .get('/api/v1/tenant/settings')
      .set('x-tenant-id', suspended.tenant._id.toString());
    expect(suspendedRes.statusCode).toBe(403);
  });

  it('resolves custom domains and subdomains strictly without falling back on unknown hosts', async () => {
    await ensureDefaultTenant();
    const acme = await createTenantBundle({
      slug: 'acme',
      displayName: 'Acme Learning',
      brandName: 'Acme Brand',
      primaryColor: '#7c3aed',
    });
    await TenantDomain.create({
      tenantId: acme.tenant._id,
      domain: 'learn.acme.org',
      isPrimary: true,
      isCustom: true,
      status: 'active',
    });
    await createTenantBundle({
      slug: 'paused',
      displayName: 'Paused School',
      brandName: 'Paused Brand',
      primaryColor: '#000000',
      status: 'suspended',
    });

    const domainRes = await request(app)
      .get('/api/v1/tenant/settings')
      .set('Host', 'learn.acme.org');
    expect(domainRes.statusCode).toBe(200);
    expect(domainRes.body.data.tenant._id).toBe(acme.tenant._id.toString());

    const subdomainRes = await request(app)
      .get('/api/v1/tenant/settings')
      .set('Host', 'acme.edumentor.com');
    expect(subdomainRes.statusCode).toBe(200);
    expect(subdomainRes.body.data.tenant._id).toBe(acme.tenant._id.toString());

    const pausedSubdomainRes = await request(app)
      .get('/api/v1/tenant/settings')
      .set('Host', 'paused.edumentor.com');
    expect(pausedSubdomainRes.statusCode).toBe(403);

    const unknownHostRes = await request(app)
      .get('/api/v1/tenant/settings')
      .set('Host', 'unknown.example.com');
    expect(unknownHostRes.statusCode).toBe(400);
    expect(unknownHostRes.body.message).toBe('Tenant context missing');
  });

  it('does not implicitly fall back in production when DEFAULT_TENANT_SLUG is unset', async () => {
    await ensureDefaultTenant();
    const prevNodeEnv = process.env.NODE_ENV;
    const prevSlug = process.env.DEFAULT_TENANT_SLUG;
    try {
      process.env.NODE_ENV = 'production';
      delete process.env.DEFAULT_TENANT_SLUG;

      const res = await request(app).get('/api/v1/tenant/settings');
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe('Tenant context missing');
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
      if (prevSlug === undefined) {
        delete process.env.DEFAULT_TENANT_SLUG;
      } else {
        process.env.DEFAULT_TENANT_SLUG = prevSlug;
      }
    }
  });

  it('preserves authentication and authorization on tenant mutations and isolates updates', async () => {
    const defaultTenant = await ensureDefaultTenant();
    const otherTenant = await createTenantBundle({
      slug: 'other-academy',
      displayName: 'Other Academy',
      brandName: 'Other Brand',
      primaryColor: '#ea580c',
    });

    const unauthRes = await request(app)
      .put('/api/v1/tenant/settings')
      .send({ brandName: 'Unauthorized Change' });
    expect(unauthRes.statusCode).toBe(401);

    const studentData = userFactory.build({ email: 'tenant-student@example.com' });
    await Student.create({ ...studentData, role: 'Student', emailVerified: true, status: 'Active' });
    const studentToken = (await loginAs(studentData.email, studentData.password, 'Student')).body.data.accessToken;

    const studentRes = await request(app)
      .put('/api/v1/tenant/settings')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ brandName: 'Student Change' });
    expect(studentRes.statusCode).toBe(403);

    const adminData = userFactory.buildAdmin({ email: 'tenant-admin@example.com' });
    await Admin.create(adminData);
    const adminToken = (await loginAs(adminData.email, adminData.password, 'Admin')).body.data.accessToken;

    const updateRes = await request(app)
      .put('/api/v1/tenant/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .set('x-tenant-id', otherTenant.tenant._id.toString())
      .send({ brandName: 'Updated Other Brand', timezone: 'Asia/Kolkata' });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.brandName).toBe('Updated Other Brand');

    const defaultSettings = await TenantSettings.findOne({ tenantId: defaultTenant._id });
    expect(defaultSettings.brandName).toBe(defaultTenant.displayName);
  });

  it('keeps existing public endpoints returning 200 with tenant context active', async () => {
    await ensureDefaultTenant();

    expect((await request(app).get('/api/v1/i18n/translations/en')).statusCode).toBe(200);
    expect((await request(app).get('/api/v1/cms/menus')).statusCode).toBe(200);
    expect((await request(app).get('/api/v1/announcements')).statusCode).toBe(200);
    expect((await request(app).get('/api/v1/courses')).statusCode).toBe(200);
  });
});
