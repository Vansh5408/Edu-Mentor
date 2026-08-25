const AnalyticsSnapshot = require('../models/AnalyticsSnapshot');
const EventLog = require('../models/EventLog');
const WarehouseJob = require('../models/WarehouseJob');
const logger = require('../utils/logger');

class ETLManagerService {

        async runDailySnapshot(tenantId, date) {
        const job = new WarehouseJob({
            jobType: 'ETL_Snapshot',
            status: 'Running',
            startedAt: new Date()
        });
        await job.save();

        try {
            
            const targetDate = new Date(date);
            targetDate.setHours(0,0,0,0);
            
            const nextDay = new Date(targetDate);
            nextDay.setDate(nextDay.getDate() + 1);

            
            
            
            const events = await EventLog.aggregate([
                { 
                    $match: { 
                        tenantId, 
                        timestamp: { $gte: targetDate, $lt: nextDay } 
                    } 
                },
                {
                    $group: {
                        _id: "$eventName",
                        count: { $sum: 1 }
                    }
                }
            ]);

            
            const metrics = {
                activeUsers: events.find(e => e._id === 'User Logged In')?.count || 0,
                newSignups: events.find(e => e._id === 'User Registered')?.count || 0,
                courseCompletions: events.find(e => e._id === 'Course Completed')?.count || 0,
                aiRequests: events.find(e => e._id === 'AI Request Processed')?.count || 0,
                revenue: 0 
            };

            
            await AnalyticsSnapshot.findOneAndUpdate(
                { tenantId, type: 'Daily', date: targetDate },
                { metrics, jobId: job._id },
                { upsert: true, new: true }
            );

            job.status = 'Completed';
            job.recordsProcessed = events.length;
            job.completedAt = new Date();
            await job.save();

        } catch (error) {
            logger.error('ETL Job Failed', error);
            job.status = 'Failed';
            job.errorLogs.push(error.message);
            job.completedAt = new Date();
            await job.save();
        }
    }
}

module.exports = new ETLManagerService();
