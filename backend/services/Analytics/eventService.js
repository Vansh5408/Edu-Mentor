const AnalyticsEvent = require('../../models/Analytics/analyticsEventModel');

class EventService {
    static async trackEvent(data) {
    try {
      const event = await AnalyticsEvent.create({
        eventType: data.eventType,
        user: data.user,
        userModel: data.userModel,
        entityId: data.entityId,
        entityType: data.entityType,
        metadata: data.metadata
      });
      return event;
    } catch (error) {
      console.error('Failed to track analytics event:', error);
      
      return null;
    }
  }

    static async getEvents(filters, limit = 50) {
    return AnalyticsEvent.find(filters).sort({ createdAt: -1 }).limit(limit);
  }
}

module.exports = EventService;
