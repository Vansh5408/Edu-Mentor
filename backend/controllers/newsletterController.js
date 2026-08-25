const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const logger = require('../utils/logger');
const { BadRequestError } = require('../utils/AppError');

exports.subscribe = async (req, res, next) => {
  try {
    const { email, source } = req.body;
    if (!email) {
      throw new BadRequestError('Email is required');
    }

    let subscriber = await NewsletterSubscriber.findOne({ email: email.toLowerCase() });
    
    if (subscriber) {
      if (subscriber.status === 'unsubscribed') {
        subscriber.status = 'subscribed';
        subscriber.subscribedAt = Date.now();
        await subscriber.save();
        return res.status(200).json({ success: true, message: 'Resubscribed successfully' });
      }
      return res.status(200).json({ success: true, message: 'Already subscribed' });
    }

    subscriber = await NewsletterSubscriber.create({ email, source });
    res.status(201).json({ success: true, message: 'Subscribed successfully', data: subscriber });
  } catch (error) {
    logger.error('Error in newsletter subscribe:', error);
    next(error);
  }
};

exports.unsubscribe = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new BadRequestError('Email is required');
    }

    const subscriber = await NewsletterSubscriber.findOne({ email: email.toLowerCase() });
    if (subscriber) {
      subscriber.status = 'unsubscribed';
      await subscriber.save();
    }
    
    res.status(200).json({ success: true, message: 'Unsubscribed successfully' });
  } catch (error) {
    logger.error('Error in newsletter unsubscribe:', error);
    next(error);
  }
};

exports.getSubscribers = async (req, res, next) => {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ subscribedAt: -1 });
    res.status(200).json({ success: true, data: subscribers });
  } catch (error) {
    logger.error('Error fetching subscribers:', error);
    next(error);
  }
};
