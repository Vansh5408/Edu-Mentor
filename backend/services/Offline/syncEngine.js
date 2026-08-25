const SyncQueue = require('../../models/Offline/SyncQueue');
const OfflineActivity = require('../../models/Offline/OfflineActivity');
const Progress = require('../../models/Progress/Progress'); 

const mongoose = require('mongoose');

class SyncEngine {
    async processClientSync(userId, deviceId, syncPayload) {
    const { items, lastSyncAt } = syncPayload;
    const results = {
      successful: [],
      failed: [],
      conflicts: []
    };

    const DeviceSession = mongoose.model('DeviceSession');
    const session = await DeviceSession.findOne({ user: userId, deviceId });

    if (!session) {
      throw new Error('Invalid device session');
    }

    for (const item of items) {
      try {
        const resolution = await this.resolveConflict(item, userId);
        
        if (resolution.status === 'Conflict') {
          results.conflicts.push({
            clientId: item.id,
            serverState: resolution.serverState
          });
          continue;
        }

        
        await this.applySyncAction(item, userId, session._id);
        
        results.successful.push(item.id);
      } catch (error) {
        console.error(`Sync error for item ${item.id}:`, error);
        results.failed.push({
          clientId: item.id,
          error: error.message
        });
      }
    }

    
    session.lastSyncAt = new Date();
    await session.save();

    return results;
  }

  async resolveConflict(clientItem, userId) {
    
    
    
    
    
    
    
    
    if (clientItem.type === 'LessonProgress') {
       const ProgressModel = mongoose.model('Progress');
       const serverProgress = await ProgressModel.findOne({ 
           user: userId, 
           course: clientItem.payload.courseId 
       });

       if (serverProgress && serverProgress.updatedAt > new Date(clientItem.timestamp)) {
           
           const lessonProg = serverProgress.lessons.find(l => l.lesson.toString() === clientItem.payload.lessonId);
           if (lessonProg && lessonProg.completedAt && !clientItem.payload.completed) {
               return { status: 'Conflict', serverState: lessonProg };
           }
       }
    }

    return { status: 'Resolved' };
  }

  async applySyncAction(item, userId, sessionId) {
    const { type, payload, timestamp } = item;
    
    
    await SyncQueue.create({
      user: userId,
      deviceSession: sessionId,
      actionType: type,
      payload: payload,
      status: 'Completed',
      clientTimestamp: timestamp
    });

    switch (type) {
      case 'LessonProgress':
        await this.updateLessonProgress(userId, payload);
        break;
      case 'QuizAttempt':
        await this.saveQuizAttempt(userId, payload);
        break;
      case 'ActivityLog':
        await OfflineActivity.create({
          user: userId,
          deviceSession: sessionId,
          activityType: payload.activityType,
          course: payload.courseId,
          lesson: payload.lessonId,
          duration: payload.duration,
          clientTimestamp: timestamp,
          synced: true
        });
        break;
      default:
        console.warn('Unknown sync action type:', type);
    }
  }

  async updateLessonProgress(userId, payload) {
    const ProgressModel = mongoose.model('Progress');
    
    
    let progress = await ProgressModel.findOne({ user: userId, course: payload.courseId });
    if (!progress) {
      progress = new ProgressModel({ user: userId, course: payload.courseId, lessons: [] });
    }

    
    const lessonIndex = progress.lessons.findIndex(l => l.lesson.toString() === payload.lessonId);
    if (lessonIndex >= 0) {
      if (payload.completed && !progress.lessons[lessonIndex].isCompleted) {
        progress.lessons[lessonIndex].isCompleted = true;
        progress.lessons[lessonIndex].completedAt = new Date();
      }
      progress.lessons[lessonIndex].watchTime = Math.max(progress.lessons[lessonIndex].watchTime || 0, payload.watchTime || 0);
    } else {
      progress.lessons.push({
        lesson: payload.lessonId,
        isCompleted: payload.completed || false,
        completedAt: payload.completed ? new Date() : null,
        watchTime: payload.watchTime || 0
      });
    }

    
    await progress.save();
  }

  async saveQuizAttempt(userId, payload) {
    
    const QuizResult = mongoose.model('QuizResult');
    
    const existingResult = await QuizResult.findOne({
      student: userId,
      quiz: payload.quizId,
      attemptNumber: payload.attemptNumber
    });

    if (!existingResult) {
      await QuizResult.create({
        student: userId,
        quiz: payload.quizId,
        score: payload.score,
        totalQuestions: payload.totalQuestions,
        answers: payload.answers,
        timeTaken: payload.timeTaken,
        isPassed: payload.isPassed,
        attemptNumber: payload.attemptNumber,
        completedAt: new Date(payload.completedAt)
      });
    }
  }
}

module.exports = new SyncEngine();
