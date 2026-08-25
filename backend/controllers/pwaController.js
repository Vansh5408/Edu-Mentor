const PushSubscription = require('../models/PWA/PushSubscription');


exports.subscribePush = async (req, res) => {
  try {
    const { deviceId, subscription } = req.body;

    if (!deviceId || !subscription) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    
    await PushSubscription.findOneAndUpdate(
      { user: req.user._id, deviceId },
      { 
        user: req.user._id, 
        deviceId, 
        subscription,
        isActive: true
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Push subscription saved successfully'
    });
  } catch (error) {
    console.error('Error saving push subscription:', error);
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
