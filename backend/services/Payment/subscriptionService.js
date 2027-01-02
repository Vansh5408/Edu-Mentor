const Subscription = require('../../models/Payment/subscriptionModel');
const Product = require('../../models/Payment/productModel');
const AppError = require('../../utils/AppError');

// Subscription model currently defines endDate as required: true; use far-future sentinel for lifetime plans.
const LIFETIME_END_DATE = new Date('9999-12-31T23:59:59.999Z');

const hasFiniteDuration = (months) => Number.isFinite(months) && months > 0;

class SubscriptionService {
  static async activateSubscription(userId, productId) {
    const product = await Product.findById(productId);
    if (!product || product.type !== 'Subscription') {
      throw new AppError('Invalid subscription product', 400);
    }

    const now = new Date();
    const durationMonths = Number(product.accessDurationMonths);
    const isLifetime = !product.accessDurationMonths || !hasFiniteDuration(durationMonths);

    let sub = await Subscription.findOne({ user: userId, plan: productId });

    if (sub) {
      if (isLifetime) {
        sub.endDate = LIFETIME_END_DATE;
      } else {
        const currentEnd = sub.endDate instanceof Date && !Number.isNaN(sub.endDate.getTime())
          ? sub.endDate.getTime()
          : now.getTime();
        if (currentEnd >= LIFETIME_END_DATE.getTime()) {
          sub.endDate = LIFETIME_END_DATE;
        } else {
          const nextEnd = new Date(Math.max(currentEnd, now.getTime()));
          nextEnd.setMonth(nextEnd.getMonth() + durationMonths);
          sub.endDate = nextEnd;
        }
      }
      sub.status = 'Active';
      await sub.save();
    } else {
      let endDate;
      if (isLifetime) {
        endDate = LIFETIME_END_DATE;
      } else {
        endDate = new Date(now);
        endDate.setMonth(endDate.getMonth() + durationMonths);
      }

      sub = await Subscription.create({
        user: userId,
        plan: productId,
        startDate: now,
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
      $or: [
        { endDate: null },
        { endDate: { $gt: new Date() } }
      ]
    }).populate('plan');
  }

  static async hasGlobalAccess(userId) {
    const subs = await this.getActiveSubscriptions(userId);
    return subs.length > 0;
  }
}

module.exports = SubscriptionService;
