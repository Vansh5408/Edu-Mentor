const PushSubscription = require('../models/PWA/PushSubscription');
const logger = require('../utils/logger');


exports.subscribePush = async (req, res) => {
  try {
    if (!req.user || (!req.user._id && !req.user.id)) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const userId = req.user._id || req.user.id;
    const { deviceId, subscription } = req.body || {};

    if (typeof deviceId !== 'string' || !deviceId.trim() || !subscription || typeof subscription !== 'object' || Array.isArray(subscription)) {
      return res.status(400).json({ success: false, message: 'Missing or invalid required fields' });
    }
    const { endpoint, expirationTime = null, keys } = subscription;
    if (
      typeof endpoint !== 'string' ||
      !endpoint.trim() ||
      !keys ||
      typeof keys !== 'object' ||
      typeof keys.p256dh !== 'string' ||
      typeof keys.auth !== 'string'
    ) {
      return res.status(400).json({ success: false, message: 'Invalid push subscription payload' });
    }

    const sanitizedSubscription = {
      endpoint: endpoint.trim(),
      expirationTime,
      keys: {
        p256dh: keys.p256dh,
        auth: keys.auth
      }
    };

    await PushSubscription.findOneAndUpdate(
      { user: userId, deviceId: deviceId.trim() },
      { 
        $set: {
          user: userId, 
          deviceId: deviceId.trim(), 
          subscription: sanitizedSubscription,
          isActive: true
        }
      },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Push subscription saved successfully'
    });
  } catch (error) {
    logger.error('Error saving push subscription:', error);
    res.status(500).json({ success: false, message: 'Failed to save subscription' });
  }
};

exports.getAppVersion = async (req, res) => {
  
  res.status(200).json({
    success: true,
    data: {
      version: process.env.APP_VERSION || '1.0.0',
      forceUpdate: false,
      message: 'App is up to date'
    }
  });
};

exports.getVapidPublicKey = async (req, res) => {
  
  
  const vapidPublicKey = process.env.VAPID_PUBLIC_KEY || 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';
  
  res.status(200).json({
    success: true,
    data: {
      publicKey: vapidPublicKey
    }
  });
};
