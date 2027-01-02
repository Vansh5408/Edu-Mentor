const SSOConfiguration = require('../models/iam/SSOConfiguration');
const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Parent = require('../models/Parent/Parent');
const jwt = require('jsonwebtoken');

class SSOProviderService {

    async _findUserByEmail(email) {
        const normalized = email.trim().toLowerCase();
        const [student, teacher, admin, parent] = await Promise.all([
            Student.findOne({ email: normalized }),
            Teacher.findOne({ email: normalized }),
            Admin.findOne({ email: normalized }),
            Parent.findOne({ email: normalized })
        ]);
        return admin || teacher || parent || student || null;
    }

    async handleProviderCallback(organizationId, provider, externalProfile) {
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new Error('Server misconfiguration: JWT_SECRET is not set');
        }

        if (!organizationId || !provider) {
            throw new Error('Organization ID and SSO provider are required');
        }

        const config = await SSOConfiguration.findOne({ organizationId, provider, isActive: true });
        if (!config) throw new Error('SSO Configuration not active for this provider.');

        if (!externalProfile || typeof externalProfile.email !== 'string' || !externalProfile.email.trim()) {
            throw new Error('A valid SSO assertion profile with email is required');
        }

        const assertionVerified = Boolean(
            externalProfile.assertionVerified === true ||
            externalProfile.emailVerified === true ||
            externalProfile.verified === true
        );
        if (!assertionVerified) {
            throw new Error('SSO assertion is not verified');
        }

        const user = await this._findUserByEmail(externalProfile.email);
        if (!user) {
            throw new Error('No provisioned account exists for this SSO email');
        }

        if (user.status && user.status !== 'Active') {
            throw new Error('Account is not active');
        }

        const token = jwt.sign(
            { id: user._id, role: user.role, orgId: organizationId },
            jwtSecret,
            { expiresIn: '1d' }
        );

        return { user, token };
    }
}

module.exports = new SSOProviderService();
