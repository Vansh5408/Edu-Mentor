const tenantContext = require('../../utils/tenantContext');

module.exports = function tenantPlugin(schema, options) {
  
  if (!options || options.skipTenant !== true) {
    schema.add({
      tenantId: {
        type: require('mongoose').Schema.Types.ObjectId,
        ref: 'Tenant',
        index: true
      }
    });

    const applyTenantFilter = function() {
      const tenantId = tenantContext.getStore();
      
      if (tenantId) {
        
        this.where({ tenantId });
      }
      
    };

    
    schema.pre('find', applyTenantFilter);
    schema.pre('findOne', applyTenantFilter);
    schema.pre('findOneAndUpdate', applyTenantFilter);
    schema.pre('countDocuments', applyTenantFilter);
    schema.pre('count', applyTenantFilter);
    schema.pre('update', applyTenantFilter);
    schema.pre('updateOne', applyTenantFilter);
    schema.pre('updateMany', applyTenantFilter);

    
    schema.pre('save', function() {
      const tenantId = tenantContext.getStore();
      if (tenantId && !this.tenantId) {
        this.tenantId = tenantId;
      }
      
    });

    
    schema.pre('insertMany', function(docs) {
      const tenantId = tenantContext.getStore();
      if (tenantId) {
        if (Array.isArray(docs)) {
            docs.forEach(doc => {
                if (!doc.tenantId) doc.tenantId = tenantId;
            });
        }
      }
      
    });
  }
};
