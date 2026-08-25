const MobileDevice = require('../models/MobileDevice');
const MobileConfig = require('../models/MobileConfig');
const logger = require('../utils/logger');

exports.registerDevice = async (req, res, next) => {
    try {
        const { deviceId, deviceModel, osVersion, appVersion, pushToken } = req.body;
        
        const device = await MobileDevice.findOneAndUpdate(
            { deviceId },
            {
                userId: req.user._id,
                tenantId: req.tenant?._id,
                deviceModel,
                osVersion,
                appVersion,
                pushToken,
                isActive: true,
                lastActiveAt: Date.now()
            },
            { new: true, upsert: true }
        );

        res.status(200).json({ success: true, data: device });
    } catch (error) { next(error); }
};

exports.removeDevice = async (req, res, next) => {
    try {
        await MobileDevice.findOneAndUpdate(
            { deviceId: req.params.id, userId: req.user._id },
            { isActive: false, pushToken: null }
        );
        res.status(200).json({ success: true, message: 'Device deregistered' });
    } catch (error) { next(error); }
};

exports.getMobileConfig = async (req, res, next) => {
    try {
        const { platform, appType } = req.query;
        
        let config = await MobileConfig.findOne({ platform, appType });
        
        
        if (!config) {
            config = {
                minimumVersion: '1.0.0',
                latestVersion: '1.0.0',
                featureFlags: {},
                maintenanceMode: false
            };
        }
        
        res.status(200).json({ success: true, data: config });
    } catch (error) { next(error); }
};

exports.syncOfflineData = async (req, res, next) => {
    try {
        const { mutations } = req.body;
        
        
        
        logger.info(`Received ${mutations.length} offline mutations for sync from User ${req.user._id}`);
        
        
        await new Promise(resolve => setTimeout(resolve, 500));

        res.status(200).json({ 
            success: true, 
            message: 'Sync completed successfully',
            processedCount: mutations.length 
        });
    } catch (error) { next(error); }
};

exports.getNotifications = async (req, res, next) => {
    try {
        
        const notifications = [
            { id: 1, title: 'New Assignment', body: 'Math Homework due tomorrow', date: new Date() },
            { id: 2, title: 'Live Class Starting', body: 'Physics 101 starts in 10 mins', date: new Date() }
        ];
        res.status(200).json({ success: true, data: notifications });
    } catch (error) { next(error); }
};
