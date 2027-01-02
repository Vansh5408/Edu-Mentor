const mongoose = require('mongoose');
const SyncQueue = require('../../models/Offline/SyncQueue');
const OfflineActivity = require('../../models/Offline/OfflineActivity');
const DeviceSession = require('../../models/Offline/DeviceSession');
const Progress = require('../../models/Progress/Progress');
const Enrollment = require('../../models/Enrollment/Enrollment');
const Lesson = require('../../models/Lesson/Lesson');
const Topic = require('../../models/Topic/Topic');
const Chapter = require('../../models/Chapter/Chapter');
const Quiz = require('../../models/Quiz/Quiz');
const Question = require('../../models/Quiz/Question');
const QuizAttempt = require('../../models/Quiz/QuizAttempt');
const QuizResult = require('../../models/Quiz/QuizResult');
const logger = require('../../utils/logger');

const ALLOWED_ACTIVITY_TYPES = new Set([
  'VideoWatched',
  'DocumentRead',
  'AppOpened',
  'ContentDownloaded',
  'ContentDeleted'
]);

const toValidDate = (value) => {
  const d = value ? new Date(value) : new Date();
  return Number.isNaN(d.getTime()) ? new Date() : d;
};

const getCourseLessonIds = async (courseId) => {
  const chapters = await Chapter.find({ courseRef: courseId }).select('_id').lean();
  const chapterIds = chapters.map(c => c._id);
  const topics = chapterIds.length > 0
    ? await Topic.find({ chapterRef: { $in: chapterIds } }).select('_id').lean()
    : [];
  const topicIds = topics.map(t => t._id);

  const orClauses = [{ courseRef: courseId }];
  if (chapterIds.length > 0) orClauses.push({ chapterRef: { $in: chapterIds } });
  if (topicIds.length > 0) orClauses.push({ topicRef: { $in: topicIds } });

  const lessons = await Lesson.find({ $or: orClauses, status: 'Published' }).select('_id').lean();
  return lessons.map(l => String(l._id));
};

const lessonBelongsToCourse = async (lesson, courseId) => {
  const targetCourseId = String(courseId);
  if (lesson.courseRef) {
    return String(lesson.courseRef) === targetCourseId;
  }
  if (lesson.chapterRef) {
    const chapter = await Chapter.findById(lesson.chapterRef).select('courseRef').lean();
    return Boolean(chapter && String(chapter.courseRef) === targetCourseId);
  }
  if (lesson.topicRef) {
    const topic = await Topic.findById(lesson.topicRef).select('chapterRef').lean();
    if (!topic) return false;
    const chapter = await Chapter.findById(topic.chapterRef).select('courseRef').lean();
    return Boolean(chapter && String(chapter.courseRef) === targetCourseId);
  }
  return false;
};

const normalizeSelectedAnswers = (raw) => {
  if (raw === undefined || raw === null || raw === '') return [];
  const arr = Array.isArray(raw) ? raw : [raw];
  return [...new Set(arr.map(v => String(v).trim()).filter(Boolean))];
};

const getCorrectAnswers = (question) => {
  if (Array.isArray(question.options)) {
    const correct = question.options
      .filter(o => o && o.isCorrect && o.text !== undefined)
      .map(o => String(o.text).trim())
      .filter(Boolean);
    if (correct.length > 0) return [...new Set(correct)];
  }
  if (question.correctAnswer !== undefined && question.correctAnswer !== null && String(question.correctAnswer).trim()) {
    return [String(question.correctAnswer).trim()];
  }
  return [];
};

class SyncEngine {
  async processClientSync(userId, deviceId, syncPayload) {
    const { items } = syncPayload;
    const results = {
      successful: [],
      failed: [],
      conflicts: []
    };

    const session = await DeviceSession.findOne({ user: userId, deviceId, isActive: true });
    if (!session) {
      throw new Error('Invalid device session');
    }

    for (const item of items) {
      if (!item || typeof item !== 'object' || !item.type || !item.payload || typeof item.payload !== 'object') {
        results.failed.push({
          clientId: item?.id,
          error: 'Invalid sync item format'
        });
        continue;
      }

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
        logger.error('Sync error for item %s: %s', item.id, error.message);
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
      const { courseId, lessonId, completed } = clientItem.payload;
      if (!mongoose.Types.ObjectId.isValid(courseId) || !mongoose.Types.ObjectId.isValid(lessonId)) {
        return { status: 'Resolved' };
      }

      const serverProgress = await Progress.findOne({
        studentRef: userId,
        courseRef: courseId
      }).lean();

      const clientTs = toValidDate(clientItem.timestamp);
      if (serverProgress && serverProgress.updatedAt > clientTs) {
        const alreadyCompleted = Array.isArray(serverProgress.completedLessons) &&
          serverProgress.completedLessons.some(id => String(id) === String(lessonId));
        if (alreadyCompleted && !completed) {
          return {
            status: 'Conflict',
            serverState: {
              lessonId,
              completed: true,
              completionPercentage: serverProgress.completionPercentage,
              updatedAt: serverProgress.updatedAt
            }
          };
        }
      }
    }

    return { status: 'Resolved' };
  }

  async applySyncAction(item, userId, sessionId) {
    const { type, payload, timestamp } = item;
    if (!['LessonProgress', 'QuizAttempt', 'ActivityLog'].includes(type)) {
      throw new Error(`Unsupported sync action type: ${type}`);
    }

    const queueEntry = await SyncQueue.create({
      user: userId,
      deviceSession: sessionId,
      actionType: type,
      payload,
      status: 'Processing',
      clientTimestamp: toValidDate(timestamp)
    });

    try {
      switch (type) {
        case 'LessonProgress':
          await this.updateLessonProgress(userId, payload);
          break;
        case 'QuizAttempt':
          await this.saveQuizAttempt(userId, payload);
          break;
        case 'ActivityLog': {
          if (!ALLOWED_ACTIVITY_TYPES.has(payload.activityType)) {
            throw new Error(`Invalid activityType: ${payload.activityType}`);
          }
          const courseId = payload.courseId && mongoose.Types.ObjectId.isValid(payload.courseId)
            ? payload.courseId
            : undefined;
          const lessonId = payload.lessonId && mongoose.Types.ObjectId.isValid(payload.lessonId)
            ? payload.lessonId
            : undefined;
          const duration = Number(payload.duration);
          await OfflineActivity.create({
            user: userId,
            deviceSession: sessionId,
            activityType: payload.activityType,
            ...(courseId ? { course: courseId } : {}),
            ...(lessonId ? { lesson: lessonId } : {}),
            duration: Number.isFinite(duration) && duration >= 0 ? duration : 0,
            clientTimestamp: toValidDate(timestamp),
            synced: true
          });
          break;
        }
      }

      await SyncQueue.findByIdAndUpdate(queueEntry._id, { status: 'Completed' });
    } catch (error) {
      await SyncQueue.findByIdAndUpdate(queueEntry._id, {
        status: 'Failed',
        conflictResolutionDetails: error.message
      });
      throw error;
    }
  }

  async updateLessonProgress(userId, payload) {
    const { courseId, lessonId, completed, watchTime } = payload;
    if (!mongoose.Types.ObjectId.isValid(courseId) || !mongoose.Types.ObjectId.isValid(lessonId)) {
      throw new Error('Valid courseId and lessonId are required');
    }

    const enrollment = await Enrollment.findOne({
      student: userId,
      course: courseId,
      status: { $in: ['Active', 'Completed'] }
    });
    if (!enrollment) {
      throw new Error('User is not enrolled in this course');
    }

    const lesson = await Lesson.findById(lessonId).lean();
    if (!lesson || !(await lessonBelongsToCourse(lesson, courseId))) {
      throw new Error('Lesson does not belong to the specified course');
    }

    const numericWatchTime = Number(watchTime);
    const updateOps = {
      $set: { lastWatchedLesson: lessonId }
    };
    if (completed) {
      updateOps.$addToSet = { completedLessons: lessonId };
    }
    if (Number.isFinite(numericWatchTime) && numericWatchTime >= 0) {
      updateOps.$max = { totalWatchTime: numericWatchTime };
    }

    const progress = await Progress.findOneAndUpdate(
      { studentRef: userId, courseRef: courseId },
      updateOps,
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    const publishedLessonIds = await getCourseLessonIds(courseId);
    const completedSet = new Set((progress.completedLessons || []).map(id => String(id)));
    const validCompletedCount = publishedLessonIds.length > 0
      ? publishedLessonIds.filter(id => completedSet.has(id)).length
      : completedSet.size;
    const completionPercentage = publishedLessonIds.length > 0
      ? Math.min(100, Math.round((validCompletedCount / publishedLessonIds.length) * 100))
      : progress.completionPercentage;

    if (progress.completionPercentage !== completionPercentage) {
      progress.completionPercentage = completionPercentage;
      await progress.save();
    }

    if (completed) {
      await Enrollment.findByIdAndUpdate(enrollment._id, {
        $addToSet: { completedLessons: lessonId },
        $set: {
          progressPercentage: completionPercentage,
          ...(completionPercentage >= 100 ? { status: 'Completed' } : {})
        }
      });
    }

    return progress;
  }

  async saveQuizAttempt(userId, payload) {
    const { quizId, answers, timeTaken, completedAt, startedAt } = payload;
    if (!quizId || !mongoose.Types.ObjectId.isValid(quizId)) {
      throw new Error('Valid quizId is required');
    }

    const quiz = await Quiz.findById(quizId).lean();
    if (!quiz) {
      throw new Error('Quiz not found');
    }
    if (quiz.status !== 'Active' && !quiz.published && !quiz.isPublished) {
      throw new Error('Quiz is not active');
    }

    const existingResult = await QuizResult.findOne({
      studentRef: userId,
      quizRef: quiz._id
    }).lean();
    if (existingResult) {
      return existingResult;
    }

    const questionQuery = Array.isArray(quiz.questionIds) && quiz.questionIds.length > 0
      ? { $or: [{ _id: { $in: quiz.questionIds } }, { quizRef: quiz._id }] }
      : { quizRef: quiz._id };

    const questions = await Question.find(questionQuery).lean();
    const seenIds = new Set();
    const uniqueQuestions = [];
    for (const q of questions) {
      const idStr = String(q._id);
      if (!seenIds.has(idStr)) {
        seenIds.add(idStr);
        uniqueQuestions.push(q);
      }
    }

    // Score strictly server-side; ignore any client-supplied score, marks, percentage, or passed flags.
    const answersMap = answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {};
    const sanitizedAnswers = new Map();
    let correctAnswers = 0;
    let wrongAnswers = 0;
    let skipped = 0;
    let marks = 0;
    let maximumMarks = 0;
    const topicStats = new Map();

    for (const q of uniqueQuestions) {
      const qId = String(q._id);
      const qMarks = Number.isFinite(Number(q.marks)) && Number(q.marks) >= 0 ? Number(q.marks) : 1;
      maximumMarks += qMarks;

      const selected = normalizeSelectedAnswers(answersMap[qId]);
      if (selected.length > 0) {
        sanitizedAnswers.set(qId, selected);
      }

      const correct = getCorrectAnswers(q);
      const topicKey = `${q.subject || quiz.subject || 'General'}::${q.chapter || quiz.chapter || 'General'}::${q.difficulty || quiz.difficulty || 'Medium'}`;
      if (!topicStats.has(topicKey)) {
        topicStats.set(topicKey, {
          subject: q.subject || quiz.subject || 'General',
          chapter: q.chapter || quiz.chapter || 'General',
          difficulty: q.difficulty || quiz.difficulty || 'Medium',
          total: 0,
          correct: 0,
          wrong: 0,
          skipped: 0,
          accuracy: 0
        });
      }
      const stat = topicStats.get(topicKey);
      stat.total += 1;

      if (selected.length === 0) {
        skipped += 1;
        stat.skipped += 1;
      } else {
        const selectedSet = new Set(selected);
        const correctSet = new Set(correct);
        const isCorrect = correctSet.size > 0 &&
          selectedSet.size === correctSet.size &&
          [...correctSet].every(c => selectedSet.has(c));

        if (isCorrect) {
          correctAnswers += 1;
          stat.correct += 1;
          marks += qMarks;
        } else {
          wrongAnswers += 1;
          stat.wrong += 1;
          if (quiz.negativeMarking) {
            const penalty = Number(q.negativeMarks) > 0
              ? Number(q.negativeMarks)
              : (Number(quiz.negativeMarksPerQuestion) || 0);
            marks -= penalty;
          }
        }
      }
    }

    const totalQuestions = uniqueQuestions.length;
    const effectiveMaxMarks = maximumMarks > 0 ? maximumMarks : (Number(quiz.maximumMarks) || 0);
    const percentage = effectiveMaxMarks > 0 ? Math.max(0, Math.min(100, (marks / effectiveMaxMarks) * 100)) : 0;
    const attemptedCount = correctAnswers + wrongAnswers;
    const accuracy = attemptedCount > 0 ? (correctAnswers / attemptedCount) * 100 : 0;
    const passed = marks >= (Number(quiz.passingMarks) || 0);
    const safeTimeTaken = Number.isFinite(Number(timeTaken)) && Number(timeTaken) >= 0 ? Number(timeTaken) : 0;
    const submittedAt = toValidDate(completedAt);
    const startedDate = startedAt ? toValidDate(startedAt) : submittedAt;

    const topicBreakdown = [...topicStats.values()].map(s => {
      const done = s.correct + s.wrong;
      return {
        ...s,
        accuracy: done > 0 ? Number(((s.correct / done) * 100).toFixed(2)) : 0
      };
    });

    const attempt = await QuizAttempt.create({
      studentRef: userId,
      quizRef: quiz._id,
      isDynamic: Boolean(quiz.isDynamic),
      title: quiz.title,
      board: quiz.board || 'CBSE',
      classLevel: quiz.classLevel,
      subject: quiz.subject,
      chapter: quiz.chapter,
      difficulty: quiz.difficulty,
      questionIds: uniqueQuestions.map(q => q._id),
      answers: sanitizedAnswers,
      duration: quiz.duration || 30,
      remainingTime: 0,
      negativeMarking: Boolean(quiz.negativeMarking),
      negativeMarksPerQuestion: Number(quiz.negativeMarksPerQuestion) || 0,
      passingMarks: Number(quiz.passingMarks) || 0,
      maximumMarks: effectiveMaxMarks,
      startedAt: startedDate,
      submittedAt,
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      skipped,
      marks,
      percentage: Number(percentage.toFixed(2)),
      accuracy: Number(accuracy.toFixed(2)),
      timeTaken: safeTimeTaken,
      passed,
      topicBreakdown,
      status: 'Submitted'
    });

    return QuizResult.create({
      studentRef: userId,
      quizRef: quiz._id,
      attemptRef: attempt._id,
      board: quiz.board || 'CBSE',
      classLevel: quiz.classLevel,
      subject: quiz.subject,
      chapter: quiz.chapter,
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      skipped,
      marks,
      maximumMarks: effectiveMaxMarks,
      percentage: Number(percentage.toFixed(2)),
      timeTaken: safeTimeTaken,
      accuracy: Number(accuracy.toFixed(2)),
      passed,
      topicBreakdown
    });
  }
}

module.exports = new SyncEngine();
