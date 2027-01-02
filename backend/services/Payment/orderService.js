const mongoose = require('mongoose');
const Order = require('../../models/Payment/orderModel');
const Product = require('../../models/Payment/productModel');
const Coupon = require('../../models/Payment/couponModel');
const AppError = require('../../utils/AppError');
const crypto = require('crypto');

class OrderService {
  static async createOrder(userId, items, couponCode) {
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError('Order must contain at least one item', 400);
    }

    let amount = 0;
    const productsData = [];

    for (const item of items) {
      const productId = item?.productId;
      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
        throw new AppError('Invalid productId in order items', 400);
      }

      const product = await Product.findById(productId);
      if (!product || product.status !== 'Active') {
        throw new AppError(`Product ${productId} is invalid or inactive`, 400);
      }
      const price = product.discountPrice != null && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;
      amount += price;
      productsData.push({ product: product._id, price });
    }

    let discount = 0;
    let couponApplied = null;

    if (couponCode !== undefined && couponCode !== null && couponCode !== '') {
      if (typeof couponCode !== 'string') {
        throw new AppError('Invalid coupon code format', 400);
      }
      const normalizedCode = couponCode.trim().toUpperCase();
      const coupon = await Coupon.findOne({ code: normalizedCode, isActive: true });
      if (!coupon) throw new AppError('Invalid or inactive coupon', 400);
      if (coupon.expiryDate < new Date()) throw new AppError('Coupon expired', 400);
      if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
        throw new AppError('Coupon usage limit reached', 400);
      }
      if (coupon.minimumAmount && amount < coupon.minimumAmount) {
        throw new AppError(`Minimum amount of ${coupon.minimumAmount} required`, 400);
      }

      if (Array.isArray(coupon.applicableProducts) && coupon.applicableProducts.length > 0) {
        const isValidForProducts = productsData.some((p) =>
          coupon.applicableProducts.some((id) => id.equals(p.product))
        );
        if (!isValidForProducts) {
          throw new AppError('Coupon not applicable for these products', 400);
        }
      }

      if (coupon.discountType === 'Percentage') {
        const pct = Math.min(Math.max(coupon.discountValue, 0), 100);
        discount = (amount * pct) / 100;
      } else {
        discount = Math.max(coupon.discountValue, 0);
      }

      if (discount > amount) discount = amount;
      couponApplied = coupon._id;
    }

    const tax = 0;
    const finalAmount = Math.max(0, amount - discount + tax);

    const orderId = `ORD_${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    const order = await Order.create({
      orderId,
      user: userId,
      products: productsData,
      amount,
      discount,
      couponApplied,
      tax,
      finalAmount,
      orderStatus: 'Created',
      paymentStatus: 'Pending'
    });

    // Coupon usageCount is incremented atomically upon payment fulfillment, not pre-payment.
    return order;
  }

  static async getUserOrders(userId) {
    return Order.find({ user: userId })
      .populate('products.product')
      .populate('couponApplied')
      .sort({ createdAt: -1 });
  }
}

module.exports = OrderService;
