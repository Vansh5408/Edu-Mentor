const ExamSession = require('../models/ExamSession');
const ProctoringEvent = require('../models/ProctoringEvent');
const ExamViolation = require('../models/ExamViolation');
const ProctoringConfiguration = require('../models/ProctoringConfiguration');
const ExamAuditReport = require('../models/ExamAuditReport');
const logger = require('../utils/logger');

class ProctoringEngine {
  
  async recordEvent(payload) {
    try {
      const { sessionId, eventType, metadata } = payload;
      const session = await ExamSession.findById(sessionId);
      if (!session) throw new Error('Session not found');

      
      const event = new ProctoringEvent({
        sessionId: session._id,
        examId: session.examId,
        studentId: session.studentId,
        tenantId: session.tenantId,
        eventType,
        metadata
      });
      await event.save();

      
      session.lastHeartbeat = new Date();
      if (eventType === 'network_offline') {
          session.status = 'disconnected';
      } else if (eventType === 'network_online' || eventType === 'heartbeat') {
          if (session.status === 'disconnected') {
              session.reconnectCount += 1;
          }
          session.status = 'active';
      }
      await session.save();

      
      await this.evaluateRules(session, event);

      return event;
    } catch (error) {
      logger.error('Error recording proctoring event:', error);
      throw error;
    }
  }

  async evaluateRules(session, event) {
    
    let config = await ProctoringConfiguration.findOne({ examId: session.examId });
    if (!config) {
        config = await ProctoringConfiguration.findOne({ tenantId: session.tenantId, examId: null });
    }
    if (!config) return; 

    const thresholds = config.thresholds || {};

    if (event.eventType === 'tab_switch' || event.eventType === 'window_blur') {
        const blurEvents = await ProctoringEvent.countDocuments({
            sessionId: session._id,
            eventType: { $in: ['tab_switch', 'window_blur'] }
        });

        if (blurEvents >= thresholds.maxTabSwitches) {
            await this.createViolation(session, event, 'tab_switch_limit_exceeded', 'high');
            
            
            if (config.autoSubmitRules?.onMaxTabSwitches) {
                
                
            }
        }
    }

    if (event.eventType === 'fullscreen_exit' && config.requireFullscreen) {
         await this.createViolation(session, event, 'fullscreen_compliance_failure', 'medium');
    }

    
  }

  async createViolation(session, triggeringEvent, type, severity) {
      const violation = new ExamViolation({
          sessionId: session._id,
          examId: session.examId,
          studentId: session.studentId,
          tenantId: session.tenantId,
          violationType: type,
          severity,
          description: `System flagged ${type}`,
          relatedEvents: [triggeringEvent._id]
      });
      await violation.save();
      logger.info(`Violation created for session ${session._id}: ${type}`);
      return violation;
  }

  async generateAuditReport(sessionId) {
      const session = await ExamSession.findById(sessionId);
      if (!session) throw new Error('Session not found');

      const violations = await ExamViolation.find({ sessionId });
      const events = await ProctoringEvent.find({ sessionId });

      const criticalViolations = violations.filter(v => v.severity === 'critical' || v.severity === 'high').length;
      const tabSwitches = events.filter(e => e.eventType === 'tab_switch' || e.eventType === 'window_blur').length;

      let trustScore = 100;
      trustScore -= (criticalViolations * 20);
      trustScore -= (violations.length * 5);
      if (trustScore < 0) trustScore = 0;

      const report = new ExamAuditReport({
          sessionId: session._id,
          examId: session.examId,
          studentId: session.studentId,
          attemptId: session.attemptId,
          tenantId: session.tenantId,
          summary: {
              totalViolations: violations.length,
              criticalViolations,
              tabSwitches,
              totalDisconnectTime: session.totalDisconnectDuration,
              trustScore
          },
          status: criticalViolations > 0 ? 'flagged' : 'clean'
      });

      await report.save();
      return report;
  }
}

module.exports = new ProctoringEngine();
