const SSOConfiguration = require('../models/iam/SSOConfiguration');
const User = require('../models/Student/Student');
const jwt = require('jsonwebtoken');

class SSOProviderService {
    
        async handleProviderCallback(organizationId, provider, externalProfile) {
        
        const config = await SSOConfiguration.findOne({ organizationId, provider, isActive: true });
        if (!config) throw new Error('SSO Configuration not active for this provider.');

        
        let user = await User.findOne({ email: externalProfile.email });
        
        if (!user) {
            
            user = await User.create({
                email: externalProfile.email,
                firstName: externalProfile.firstName,
                lastName: externalProfile.lastName,
                role: 'Student', 
                isVerified: true
            });
            
        }

        
        const token = jwt.sign(
            { id: user._id, role: user.role, orgId: organizationId },
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '1d' }
        );

        return { user, token };
    }
}

module.exports = new SSOProviderService();
