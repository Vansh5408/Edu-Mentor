const Role = require('../models/iam/Role');
const Permission = require('../models/iam/Permission');
const UserGroup = require('../models/iam/UserGroup');

class IAMEngineService {
    
        async getUserEffectivePermissions(userId, organizationId) {
        
        
        const groups = await UserGroup.find({ organizationId, members: userId }).populate('assignedRoles');
        
        
        let roleIds = [];
        for (const group of groups) {
            for (const role of group.assignedRoles) {
                roleIds.push(role._id);
            }
        }
        
        
        
        
        const roles = await Role.find({ _id: { $in: roleIds } }).populate('permissions');
        
        
        const effectivePermissions = new Set();
        
        for (const role of roles) {
            for (const perm of role.permissions) {
                effectivePermissions.add(`${perm.resource}:${perm.action}`);
            }
        }
        
        return Array.from(effectivePermissions);
    }
    
        async checkPermission(userId, organizationId, requiredPermission) {
        
        const permissions = await this.getUserEffectivePermissions(userId, organizationId);
        return permissions.includes(requiredPermission);
    }
}

module.exports = new IAMEngineService();
