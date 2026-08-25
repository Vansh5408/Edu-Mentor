const Subscription = require('../../models/Payment/subscriptionModel');
const Product = require('../../models/Payment/productModel');

class SubscriptionService {
  static async activateSubscription(userId, productId) {
    const product = await Product.findById(productId);
    if (!product || product.type !== 'Subscription') {
       throw new Error('Invalid subscription product');
    }

    const startDate = new Date();
    let endDate = new Date();
    
    if (product.accessDurationMonths) {
       endDate.setMonth(endDate.getMonth() + product.accessDurationMonths);
    } else {
       endDate.setFullYear(endDate.getFullYear() + 100); 
    }

    
    let sub = await Subscription.findOne({ user: userId, plan: productId });
    
    if (sub) {
       
       sub.endDate = new Date(Math.max(sub.endDate.getTime(), new Date().getTime()));
       sub.endDate.setMonth(sub.endDate.getMonth() + product.accessDurationMonths);
       sub.status = 'Active';
       await sub.save();
    } else {
       
       sub = await Subscription.create({
         user: userId,
         plan: productId,
         startDate,
         endDate,
         status: 'Active'
       });
    }

    return sub;
  }

  static async getActiveSubscriptions(userId) {
    return Subscription.find({ 
      user: userId, 
      status: 'Active',
      endDate: { $gt: new Date() } 
    }).populate('plan');
  }

    static async hasGlobalAccess(userId) {
     const subs = await this.getActiveSubscriptions(userId);
     return subs.length > 0; 
  }
}

module.exports = SubscriptionService;
