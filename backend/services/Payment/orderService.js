const Order = require('../../models/Payment/orderModel');
const Product = require('../../models/Payment/productModel');
const Coupon = require('../../models/Payment/couponModel');
const crypto = require('crypto');

class OrderService {
  static async createOrder(userId, items, couponCode) {
    let amount = 0;
    const productsData = [];

    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || product.status !== 'Active') {
        throw new Error(`Product ${item.productId} is invalid or inactive`);
      }
      const price = product.discountPrice || product.price;
      amount += price;
      productsData.push({ product: product._id, price });
    }

    let discount = 0;
    let couponApplied = null;

    
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode, isActive: true });
      if (!coupon) throw new Error('Invalid or inactive coupon');
      if (coupon.expiryDate < new Date()) throw new Error('Coupon expired');
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new Error('Coupon usage limit reached');
      if (coupon.minimumAmount && amount < coupon.minimumAmount) throw new Error(`Minimum amount of ${coupon.minimumAmount} required`);
      
      if (coupon.applicableProducts.length > 0) {
         const isValidForProducts = productsData.some(p => coupon.applicableProducts.includes(p.product));
         if (!isValidForProducts) throw new Error('Coupon not applicable for these products');
      }

      if (coupon.discountType === 'Percentage') {
        discount = (amount * coupon.discountValue) / 100;
      } else {
        discount = coupon.discountValue;
      }

      
      if (discount > amount) discount = amount;
      couponApplied = coupon._id;
    }

    const tax = 0; 
    const finalAmount = amount - discount + tax;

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

    if (couponApplied) {
      await Coupon.findByIdAndUpdate(couponApplied, { $inc: { usedCount: 1 } });
    }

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
