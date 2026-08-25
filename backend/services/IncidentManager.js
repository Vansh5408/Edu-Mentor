const Incident = require('../models/Incident');
const ServiceStatus = require('../models/ServiceStatus');
const logger = require('../utils/logger');

class IncidentManager {
    async createIncident(data, userId) {
    const incident = new Incident({
      ...data,
      ownerId: userId,
      timeline: [{
        statusUpdate: 'Incident created and investigation started.',
        postedBy: userId,
        timestamp: new Date()
      }]
    });

    await incident.save();

    
    if (data.impactedServices && data.impactedServices.length > 0) {
      await this._updateServiceStatus(data.impactedServices, 'Major Outage'); 
    }

    return incident;
  }

    async updateIncident(incidentId, updateData, userId) {
    const incident = await Incident.findById(incidentId);
    if (!incident) throw new Error('Incident not found');

    if (updateData.statusUpdate) {
      incident.timeline.push({
        statusUpdate: updateData.statusUpdate,
        postedBy: userId,
        timestamp: new Date()
      });
    }

    if (updateData.status) {
      incident.status = updateData.status;
      if (updateData.status === 'Resolved') {
        incident.resolvedAt = new Date();
        
        await this._updateServiceStatus(incident.impactedServices, 'Operational');
      }
    }

    if (updateData.postmortem) {
      incident.postmortem = updateData.postmortem;
    }

    await incident.save();
    return incident;
  }

  async _updateServiceStatus(serviceIds, status) {
    try {
      await ServiceStatus.updateMany(
        { _id: { $in: serviceIds } },
        { $set: { currentStatus: status, lastUpdated: new Date() } }
      );
    } catch (error) {
      logger.error('Failed to update service status during incident management', error);
    }
  }
}

module.exports = new IncidentManager();
