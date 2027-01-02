const mongoose = require('mongoose');
const Quiz = require('../models/Quiz/Quiz');
const Question = require('../models/Quiz/Question');
const QuizAttempt = require('../models/Quiz/QuizAttempt');
const QuizResult = require('../models/Quiz/QuizResult');
const Course = require('../models/Course/Course');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/AppError');
const { _helpers } = require('./questionController');

const {
  getUserId,
  isTeacherOrAdmin,
  isAdmin,
  isValidObjectId,
  normalizeBoard,
  normalizeClassLevel,
  normalizeDifficulty,
  stripQuestionAnswers,
  buildQuestionFilter
} = _helpers;

const serializeAnswersMap = (answers) => {
  if (!answers) return {};
  if (answers instanceof Map) {
    return Object.fromEntries(answers.entries());
  }
  return { ...answers };
};

const normalizeIncomingAnswers = (answers) => {
  const result = {};
  if (!answers || typeof answers !== 'object') return result;
  for (const [qId, val] of Object.entries(answers)) {
    if (!isValidObjectId(qId)) continue;
    if (Array.isArray(val)) {
      result[qId] = val.map((v) => String(v));
    } else if (val !== undefined && val !== null && String(val).length > 0) {
      result[qId] = [String(val)];
    }
  }
  return result;
};

const sampleQuestionsByFilter = async (params) => {
  const match = buildQuestionFilter(params, { includeInactive: false });
  const requestedCount = Math.min(100, Math.max(1, Number(params.questionCount ?? params.limit) || 10));

  const pipeline = [
    { $match: match },
    { $sample: { size: requestedCount } }
  ];

  const sampled = await Question.aggregate(pipeline);
  return {
    match,
    requestedCount,
    questions: sampled
  };
};

const loadAttemptQuestionsInOrder = async (attempt) => {
  if (Array.isArray(attempt.questionIds) && attempt.questionIds.length > 0) {
    const docs = await Question.find({ _id: { $in: attempt.questionIds } }).lean();
    const map = new Map(docs.map((d) => [d._id.toString(), d]));
    return attempt.questionIds.map((id) => map.get(id.toString())).filter(Boolean);
  }
  if (attempt.quizRef) {
    const quiz = await Quiz.findById(attempt.quizRef).lean();
    if (!quiz) return [];
    const orQuery = [{ quizRef: quiz._id }];
    if (Array.isArray(quiz.questionIds) && quiz.questionIds.length > 0) {
      orQuery.push({ _id: { $in: quiz.questionIds } });
    }
    return Question.find({ $or: orQuery, isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
  }
  return [];
};

const evaluateAndBuildReview = (attempt, questions) => {
  const answersMap = serializeAnswersMap(attempt.answers);
  const negativeMarking = Boolean(attempt.negativeMarking);
  const negativePerWrong = Number(attempt.negativeMarksPerQuestion || 0);

  let correctAnswers = 0;
  let wrongAnswers = 0;
  let skipped = 0;
  let marksObtained = 0;
  let totalMaxMarks = 0;

  const topicMap = new Map();
  const difficultyMap = new Map();

  const review = questions.map((q) => {
    const qId = q._id.toString();
    const qMarks = Number(q.marks || 1);
    totalMaxMarks += qMarks;

    const rawSelections = Array.isArray(answersMap[qId]) ? answersMap[qId].map(String) : [];
    const correctOptions = (q.options || []).filter((o) => o.isCorrect);
    const correctOptionIds = correctOptions.map((o) => o._id.toString());
    const correctOptionTexts = correctOptions.map((o) => o.text);

    // Map selections that might be option IDs or exact option texts
    const selectedOptionIds = rawSelections.map((sel) => {
      const byId = (q.options || []).find((o) => o._id.toString() === sel);
      if (byId) return byId._id.toString();
      const byText = (q.options || []).find((o) => o.text === sel);
      return byText ? byText._id.toString() : sel;
    });

    const selectedOptionTexts = selectedOptionIds.map((id) => {
      const opt = (q.options || []).find((o) => o._id.toString() === id);
      return opt ? opt.text : id;
    });

    const isSkipped = selectedOptionIds.length === 0;
    let isCorrect = false;
    let marksAwarded = 0;

    if (isSkipped) {
      skipped += 1;
    } else {
      const uniqueSelected = [...new Set(selectedOptionIds)];
      isCorrect =
        uniqueSelected.length === correctOptionIds.length &&
        uniqueSelected.every((id) => correctOptionIds.includes(id));

      if (isCorrect) {
        correctAnswers += 1;
        marksAwarded = qMarks;
        marksObtained += qMarks;
      } else {
        wrongAnswers += 1;
        const penalty = negativeMarking ? negativePerWrong : 0;
        marksAwarded = -penalty;
        marksObtained -= penalty;
      }
    }

    // Topic/chapter breakdown
    const topicKey = `${q.subject || 'General'}::${q.chapter || 'General'}`;
    if (!topicMap.has(topicKey)) {
      topicMap.set(topicKey, {
        subject: q.subject || 'General',
        chapter: q.chapter || 'General',
        total: 0,
        correct: 0,
        wrong: 0,
        skipped: 0,
        accuracy: 0
      });
    }
    const tBucket = topicMap.get(topicKey);
    tBucket.total += 1;
    if (isSkipped) tBucket.skipped += 1;
    else if (isCorrect) tBucket.correct += 1;
    else tBucket.wrong += 1;

    // Difficulty breakdown
    const diffKey = q.difficulty || 'Medium';
    if (!difficultyMap.has(diffKey)) {
      difficultyMap.set(diffKey, {
        difficulty: diffKey,
        total: 0,
        correct: 0,
        wrong: 0,
        skipped: 0,
        accuracy: 0
      });
    }
    const dBucket = difficultyMap.get(diffKey);
    dBucket.total += 1;
    if (isSkipped) dBucket.skipped += 1;
    else if (isCorrect) dBucket.correct += 1;
    else dBucket.wrong += 1;

    return {
      questionId: q._id,
      questionText: q.questionText,
      questionType: q.questionType,
      board: q.board,
      classLevel: q.classLevel,
      subject: q.subject,
      chapter: q.chapter,
      difficulty: q.difficulty,
      marks: qMarks,
      options: (q.options || []).map((o) => ({
        _id: o._id,
        text: o.text,
        isCorrect: Boolean(o.isCorrect)
      })),
      selectedOptionIds,
      selectedAnswerText: selectedOptionTexts.join(', '),
      correctOptionIds,
      correctAnswerText: correctOptionTexts.join(', ') || q.correctAnswer || '',
      explanation: q.explanation || '',
      isSkipped,
      isCorrect,
      marksAwarded: Number(marksAwarded.toFixed(2))
    };
  });

  const topicBreakdown = [...topicMap.values()].map((b) => ({
    ...b,
    accuracy: (b.correct + b.wrong) > 0 ? Number(((b.correct / (b.correct + b.wrong)) * 100).toFixed(2)) : 0
  }));

  const difficultyBreakdown = [...difficultyMap.values()].map((b) => ({
    ...b,
    accuracy: (b.correct + b.wrong) > 0 ? Number(((b.correct / (b.correct + b.wrong)) * 100).toFixed(2)) : 0
  }));

  const totalQuestions = questions.length;
  const maximumMarks = totalMaxMarks > 0 ? totalMaxMarks : Number(attempt.maximumMarks || totalQuestions || 1);
  const roundedMarks = Number(marksObtained.toFixed(2));
  const percentage = Number(Math.max(0, (roundedMarks / maximumMarks) * 100).toFixed(2));
  const attempted = correctAnswers + wrongAnswers;
  const accuracy = attempted > 0 ? Number(((correctAnswers / attempted) * 100).toFixed(2)) : 0;
  const timeTaken = Math.max(
    0,
    Math.floor(((attempt.submittedAt ? new Date(attempt.submittedAt).getTime() : Date.now()) - new Date(attempt.startedAt).getTime()) / 1000)
  );
  const passingMarks = attempt.passingMarks > 0 ? attempt.passingMarks : Number((maximumMarks * 0.4).toFixed(2));
  const passed = roundedMarks >= passingMarks;

  return {
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    skipped,
    marks: roundedMarks,
    maximumMarks,
    passingMarks,
    percentage,
    accuracy,
    timeTaken,
    passed,
    topicBreakdown,
    difficultyBreakdown,
    review
  };
};

const finalizeAttempt = async (attempt, finalAnswers = null, statusLabel = 'Submitted') => {
  const now = new Date();
  const updateSet = {
    status: statusLabel,
    submittedAt: now,
    remainingTime: 0
  };
  if (finalAnswers && typeof finalAnswers === 'object') {
    const cleaned = normalizeIncomingAnswers(finalAnswers);
    for (const [qId, vals] of Object.entries(cleaned)) {
      updateSet[`answers.${qId}`] = vals;
    }
  }

  // Atomically claim the attempt so concurrent double-submits cannot race
  const claimed = await QuizAttempt.findOneAndUpdate(
    { _id: attempt._id, status: 'In Progress' },
    { $set: updateSet },
    { returnDocument: 'after' }
  );

  if (!claimed) {
    const fresh = await QuizAttempt.findById(attempt._id);
    if (!fresh) throw new NotFoundError('Attempt not found');
    if (fresh.status === 'Abandoned') {
      throw new BadRequestError('Cannot finalize an abandoned attempt');
    }
    const freshQuestions = await loadAttemptQuestionsInOrder(fresh);
    const freshScoring = evaluateAndBuildReview(fresh, freshQuestions);
    const existingResult = await QuizResult.findOne({ studentRef: fresh.studentRef, attemptRef: fresh._id }).lean();
    return {
      attemptId: fresh._id,
      quizRef: fresh.quizRef,
      isDynamic: fresh.isDynamic,
      title: fresh.title,
      board: fresh.board,
      classLevel: fresh.classLevel,
      subject: fresh.subject,
      chapter: fresh.chapter,
      difficulty: fresh.difficulty,
      status: fresh.status,
      submittedAt: fresh.submittedAt,
      resultId: existingResult?._id,
      ...freshScoring
    };
  }

  const questions = await loadAttemptQuestionsInOrder(claimed);
  const scoring = evaluateAndBuildReview(claimed, questions);

  claimed.totalQuestions = scoring.totalQuestions;
  claimed.correctAnswers = scoring.correctAnswers;
  claimed.wrongAnswers = scoring.wrongAnswers;
  claimed.skipped = scoring.skipped;
  claimed.marks = scoring.marks;
  claimed.maximumMarks = scoring.maximumMarks;
  claimed.passingMarks = scoring.passingMarks;
  claimed.percentage = scoring.percentage;
  claimed.accuracy = scoring.accuracy;
  claimed.timeTaken = scoring.timeTaken;
  claimed.passed = scoring.passed;
  claimed.topicBreakdown = scoring.topicBreakdown;
  claimed.difficultyBreakdown = scoring.difficultyBreakdown;
  claimed.remainingTime = 0;

  await claimed.save();

  const resultPayload = {
    studentRef: claimed.studentRef,
    quizRef: claimed.quizRef || null,
    attemptRef: claimed._id,
    board: claimed.board,
    classLevel: claimed.classLevel,
    subject: claimed.subject,
    chapter: claimed.chapter,
    totalQuestions: scoring.totalQuestions,
    correctAnswers: scoring.correctAnswers,
    wrongAnswers: scoring.wrongAnswers,
    skipped: scoring.skipped,
    marks: scoring.marks,
    maximumMarks: scoring.maximumMarks,
    percentage: scoring.percentage,
    timeTaken: scoring.timeTaken,
    accuracy: scoring.accuracy,
    passed: scoring.passed,
    topicBreakdown: scoring.topicBreakdown
  };

  let resultDoc;
  try {
    resultDoc = await QuizResult.findOneAndUpdate(
      { studentRef: claimed.studentRef, attemptRef: claimed._id },
      { $set: resultPayload },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  } catch (err) {
    // Handle case where legacy quizRef unique index collides on retake
    resultDoc = await QuizResult.findOne({ studentRef: claimed.studentRef, quizRef: claimed.quizRef });
    if (!resultDoc) throw err;
  }

  return {
    attemptId: claimed._id,
    quizRef: claimed.quizRef,
    isDynamic: claimed.isDynamic,
    title: claimed.title,
    board: claimed.board,
    classLevel: claimed.classLevel,
    subject: claimed.subject,
    chapter: claimed.chapter,
    difficulty: claimed.difficulty,
    status: claimed.status,
    submittedAt: claimed.submittedAt,
    resultId: resultDoc._id,
    ...scoring
  };
};

const ensureAttemptAccess = async (req, attempt, { write = false } = {}) => {
  const userId = String(getUserId(req) || '');
  if (String(attempt.studentRef) === userId) return;
  if (isAdmin(req)) return;
  if (!write && isTeacherOrAdmin(req) && attempt.quizRef) {
    const quiz = await Quiz.findById(attempt.quizRef).select('createdBy courseRef').lean();
    if (quiz?.createdBy && String(quiz.createdBy) === userId) return;
    if (quiz?.courseRef) {
      const course = await Course.findById(quiz.courseRef).select('teacherRef').lean();
      if (course?.teacherRef && String(course.teacherRef) === userId) return;
    }
  }
  throw new ForbiddenError('You do not have permission to access this attempt');
};

// POST /api/v1/quizzes/dynamic/generate
const generateDynamicTest = async (req, res) => {
  const { requestedCount, questions } = await sampleQuestionsByFilter(req.body);

  if (questions.length === 0) {
    throw new NotFoundError('No questions matched the selected board, class, subject, chapter, and difficulty filters');
  }

  const safeQuestions = questions.map(stripQuestionAnswers);
  const totalMarks = questions.reduce((sum, q) => sum + Number(q.marks || 1), 0);

  res.status(200).json(responseFormatter.success('Dynamic test generated', {
    requestedCount,
    actualCount: safeQuestions.length,
    insufficientQuestions: safeQuestions.length < requestedCount,
    totalMarks,
    filters: {
      board: normalizeBoard(req.body.board) || 'All',
      classLevel: normalizeClassLevel(req.body.classLevel ?? req.body.class) || 'All',
      subject: req.body.subject || 'All',
      chapter: req.body.chapter || req.body.chapterName || req.body.chapterId || 'All',
      difficulty: normalizeDifficulty(req.body.difficulty) || 'All'
    },
    questions: safeQuestions
  }));
};

// POST /api/v1/quizzes/dynamic/start
const startDynamicTest = async (req, res) => {
  const studentId = getUserId(req);
  const { requestedCount, questions } = await sampleQuestionsByFilter(req.body);

  if (questions.length === 0) {
    throw new NotFoundError('No questions matched the selected filters. Try broadening difficulty or chapter.');
  }

  const totalMarks = questions.reduce((sum, q) => sum + Number(q.marks || 1), 0);
  const durationMinutes = Math.min(180, Math.max(1, Number(req.body.duration) || Math.max(5, Math.ceil(questions.length * 1.5))));
  const board = normalizeBoard(req.body.board) || questions[0].board || 'CBSE';
  const classLevel = normalizeClassLevel(req.body.classLevel ?? req.body.class) || questions[0].classLevel || '10';
  const subject = req.body.subject && String(req.body.subject).toLowerCase() !== 'all'
    ? String(req.body.subject).trim()
    : (questions[0].subject || 'Mixed Subjects');
  const chapter = (req.body.chapter || req.body.chapterName) && String(req.body.chapter || req.body.chapterName).toLowerCase() !== 'all'
    ? String(req.body.chapter || req.body.chapterName).trim()
    : 'Mixed Chapters';
  const difficulty = normalizeDifficulty(req.body.difficulty) || 'Mixed';

  const attempt = await QuizAttempt.create({
    studentRef: studentId,
    quizRef: null,
    isDynamic: true,
    title: req.body.title || `${board} Class ${classLevel} ${subject} — ${chapter} Test`,
    board,
    classLevel,
    subject,
    chapter,
    difficulty,
    questionIds: questions.map((q) => q._id),
    duration: durationMinutes,
    remainingTime: durationMinutes * 60,
    negativeMarking: Boolean(req.body.negativeMarking),
    negativeMarksPerQuestion: Math.max(0, Number(req.body.negativeMarksPerQuestion) || 0),
    maximumMarks: totalMarks,
    passingMarks: Number((totalMarks * 0.4).toFixed(2)),
    totalQuestions: questions.length,
    startedAt: new Date(),
    status: 'In Progress'
  });

  const safeQuestions = questions.map(stripQuestionAnswers);

  res.status(201).json(responseFormatter.success('Dynamic test started successfully', {
    attempt: {
      ...attempt.toObject(),
      answers: serializeAnswersMap(attempt.answers)
    },
    requestedCount,
    actualCount: safeQuestions.length,
    insufficientQuestions: safeQuestions.length < requestedCount,
    questions: safeQuestions
  }));
};

// POST /api/v1/quizzes/:quizId/start
const startQuiz = async (req, res) => {
  const studentId = getUserId(req);
  const { quizId } = req.params;
  if (!isValidObjectId(quizId)) throw new BadRequestError('Invalid quizId');

  const quiz = await Quiz.findById(quizId).lean();
  if (!quiz || quiz.status !== 'Active' || !quiz.published) {
    throw new ForbiddenError('Quiz is not available');
  }

  let attempt = await QuizAttempt.findOne({ studentRef: studentId, quizRef: quizId }).sort({ createdAt: -1 });

  if (attempt && attempt.status === 'In Progress') {
    const timeElapsed = (Date.now() - new Date(attempt.startedAt).getTime()) / 1000;
    const timeLimit = quiz.duration * 60;
    if (timeElapsed >= timeLimit) {
      await finalizeAttempt(attempt, null, 'Auto-Submitted');
      throw new ForbiddenError('Time limit exceeded. Quiz auto-submitted.');
    }
    attempt.remainingTime = Math.max(0, Math.floor(timeLimit - timeElapsed));
    await attempt.save();
    const qs = (await loadAttemptQuestionsInOrder(attempt)).map(stripQuestionAnswers);
    return res.status(200).json(responseFormatter.success('Quiz resumed successfully', {
      ...attempt.toObject(),
      answers: serializeAnswersMap(attempt.answers),
      questions: qs
    }));
  }

  if (attempt && attempt.status !== 'In Progress') {
    throw new ForbiddenError('You have already attempted this quiz.');
  }

  // Gather questions from direct quizRef or linked questionIds
  const orQuery = [{ quizRef: quiz._id }];
  if (Array.isArray(quiz.questionIds) && quiz.questionIds.length > 0) {
    orQuery.push({ _id: { $in: quiz.questionIds } });
  }
  let questions = await Question.find({ $or: orQuery, isActive: true }).sort({ order: 1, createdAt: 1 }).lean();

  if (quiz.shuffleQuestions && questions.length > 1) {
    // Fisher-Yates shuffle
    for (let i = questions.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }
  }
  if (quiz.randomQuestionCount > 0 && quiz.randomQuestionCount < questions.length) {
    questions = questions.slice(0, quiz.randomQuestionCount);
  }

  const totalMarks = questions.reduce((sum, q) => sum + Number(q.marks || 1), 0) || quiz.maximumMarks;

  attempt = await QuizAttempt.create({
    studentRef: studentId,
    quizRef: quiz._id,
    isDynamic: Boolean(quiz.isDynamic),
    title: quiz.title,
    board: quiz.board || 'CBSE',
    classLevel: quiz.classLevel || '',
    subject: quiz.subject || 'General',
    chapter: quiz.chapter || 'General',
    difficulty: quiz.difficulty || 'Medium',
    questionIds: questions.map((q) => q._id),
    duration: quiz.duration,
    remainingTime: quiz.duration * 60,
    negativeMarking: Boolean(quiz.negativeMarking),
    negativeMarksPerQuestion: Number(quiz.negativeMarksPerQuestion || 0),
    maximumMarks: totalMarks,
    passingMarks: quiz.passingMarks,
    totalQuestions: questions.length,
    startedAt: new Date(),
    status: 'In Progress'
  });

  res.status(200).json(responseFormatter.success('Quiz started successfully', {
    ...attempt.toObject(),
    answers: {},
    questions: questions.map(stripQuestionAnswers)
  }));
};

const handleAutoSave = async (attempt, quizDurationMinutes, payload = {}) => {
  const timeElapsed = (Date.now() - new Date(attempt.startedAt).getTime()) / 1000;
  const timeLimit = (quizDurationMinutes || attempt.duration || 30) * 60;

  if (timeElapsed >= timeLimit) {
    return finalizeAttempt(attempt, payload.answers, 'Auto-Submitted');
  }

  const updateSet = {
    remainingTime: Math.max(0, Math.floor(timeLimit - timeElapsed))
  };
  if (payload.currentQuestionIndex !== undefined) {
    updateSet.currentQuestionIndex = Math.max(0, Number(payload.currentQuestionIndex) || 0);
  }
  if (payload.answers !== undefined && payload.answers && typeof payload.answers === 'object') {
    const cleaned = normalizeIncomingAnswers(payload.answers);
    for (const [qId, vals] of Object.entries(cleaned)) {
      updateSet[`answers.${qId}`] = vals;
    }
  }
  if (Array.isArray(payload.markedForReview)) {
    updateSet.markedForReview = payload.markedForReview.filter((id) => isValidObjectId(id));
  }
  if (Array.isArray(payload.visitedQuestions)) {
    updateSet.visitedQuestions = payload.visitedQuestions.filter((id) => isValidObjectId(id));
  }

  const saved = await QuizAttempt.findOneAndUpdate(
    { _id: attempt._id, status: 'In Progress' },
    { $set: updateSet },
    { returnDocument: 'after' }
  );
  if (!saved) {
    throw new BadRequestError('Attempt is no longer in progress');
  }

  return {
    ...saved.toObject(),
    answers: serializeAnswersMap(saved.answers)
  };
};

// PUT /api/v1/quizzes/:quizId/save
const autoSave = async (req, res) => {
  if (!isValidObjectId(req.params.quizId)) throw new BadRequestError('Invalid quizId');
  const attempt = await QuizAttempt.findOne({
    studentRef: getUserId(req),
    quizRef: req.params.quizId,
    status: 'In Progress'
  });
  if (!attempt) throw new NotFoundError('No active quiz attempt found');

  const quiz = await Quiz.findById(req.params.quizId).select('duration').lean();
  const saved = await handleAutoSave(attempt, quiz?.duration, req.body);
  res.status(200).json(responseFormatter.success('Progress saved', saved));
};

// PUT /api/v1/quizzes/attempts/:attemptId/save
const autoSaveByAttempt = async (req, res) => {
  if (!isValidObjectId(req.params.attemptId)) throw new BadRequestError('Invalid attemptId');
  const attempt = await QuizAttempt.findById(req.params.attemptId);
  if (!attempt) throw new NotFoundError('Attempt not found');
  await ensureAttemptAccess(req, attempt, { write: true });
  if (attempt.status !== 'In Progress') {
    throw new BadRequestError('Attempt is no longer in progress');
  }

  const saved = await handleAutoSave(attempt, attempt.duration, req.body);
  res.status(200).json(responseFormatter.success('Progress saved', saved));
};

// POST /api/v1/quizzes/:quizId/submit
const submitQuiz = async (req, res) => {
  if (!isValidObjectId(req.params.quizId)) throw new BadRequestError('Invalid quizId');
  const attempt = await QuizAttempt.findOne({
    studentRef: getUserId(req),
    quizRef: req.params.quizId,
    status: 'In Progress'
  });
  if (!attempt) throw new NotFoundError('No active quiz attempt found');

  const result = await finalizeAttempt(attempt, req.body?.answers, 'Submitted');
  res.status(200).json(responseFormatter.success('Quiz submitted successfully', result));
};

// POST /api/v1/quizzes/attempts/:attemptId/submit
const submitByAttempt = async (req, res) => {
  if (!isValidObjectId(req.params.attemptId)) throw new BadRequestError('Invalid attemptId');
  const attempt = await QuizAttempt.findById(req.params.attemptId);
  if (!attempt) throw new NotFoundError('Attempt not found');
  await ensureAttemptAccess(req, attempt, { write: true });
  if (attempt.status === 'Abandoned') {
    throw new BadRequestError('Cannot submit an abandoned attempt');
  }
  if (attempt.status !== 'In Progress') {
    // Idempotent return of scored result if already submitted
    const questions = await loadAttemptQuestionsInOrder(attempt);
    const review = evaluateAndBuildReview(attempt, questions);
    return res.status(200).json(responseFormatter.success('Attempt already submitted', {
      attemptId: attempt._id,
      quizRef: attempt.quizRef,
      isDynamic: attempt.isDynamic,
      title: attempt.title,
      board: attempt.board,
      classLevel: attempt.classLevel,
      subject: attempt.subject,
      chapter: attempt.chapter,
      difficulty: attempt.difficulty,
      status: attempt.status,
      submittedAt: attempt.submittedAt,
      ...review
    }));
  }

  const result = await finalizeAttempt(attempt, req.body?.answers, 'Submitted');
  res.status(200).json(responseFormatter.success('Test submitted successfully', result));
};

// GET /api/v1/quizzes/:quizId/result
const getQuizResult = async (req, res) => {
  if (!isValidObjectId(req.params.quizId)) throw new BadRequestError('Invalid quizId');
  const targetStudentId = isTeacherOrAdmin(req) && req.query.studentId
    ? req.query.studentId
    : getUserId(req);

  if (!isValidObjectId(targetStudentId)) throw new BadRequestError('Invalid studentId');

  const attempt = await QuizAttempt.findOne({
    studentRef: targetStudentId,
    quizRef: req.params.quizId,
    status: { $in: ['Submitted', 'Auto-Submitted'] }
  }).sort({ createdAt: -1 });

  if (!attempt) {
    const legacyResult = await QuizResult.findOne({ studentRef: targetStudentId, quizRef: req.params.quizId }).lean();
    if (!legacyResult) throw new NotFoundError('Result not found');
    await ensureAttemptAccess(req, legacyResult);
    return res.status(200).json(responseFormatter.success('Result fetched', legacyResult));
  }

  await ensureAttemptAccess(req, attempt);
  const questions = await loadAttemptQuestionsInOrder(attempt);
  const scoring = evaluateAndBuildReview(attempt, questions);

  res.status(200).json(responseFormatter.success('Result fetched', {
    attemptId: attempt._id,
    quizRef: attempt.quizRef,
    isDynamic: attempt.isDynamic,
    title: attempt.title,
    board: attempt.board,
    classLevel: attempt.classLevel,
    subject: attempt.subject,
    chapter: attempt.chapter,
    difficulty: attempt.difficulty,
    status: attempt.status,
    submittedAt: attempt.submittedAt,
    ...scoring
  }));
};

// GET /api/v1/quizzes/attempts/:attemptId
const getAttemptById = async (req, res) => {
  if (!isValidObjectId(req.params.attemptId)) throw new BadRequestError('Invalid attemptId');
  const attempt = await QuizAttempt.findById(req.params.attemptId);
  if (!attempt) throw new NotFoundError('Attempt not found');
  await ensureAttemptAccess(req, attempt);

  if (attempt.status === 'Abandoned') {
    throw new BadRequestError('Review is not available for abandoned attempts');
  }

  const questions = await loadAttemptQuestionsInOrder(attempt);
  if (attempt.status === 'In Progress') {
    const timeElapsed = (Date.now() - new Date(attempt.startedAt).getTime()) / 1000;
    const remaining = Math.max(0, Math.floor((attempt.duration || 30) * 60 - timeElapsed));
    return res.status(200).json(responseFormatter.success('Attempt fetched', {
      attempt: {
        ...attempt.toObject(),
        remainingTime: remaining,
        answers: serializeAnswersMap(attempt.answers)
      },
      questions: questions.map(stripQuestionAnswers)
    }));
  }

  const scoring = evaluateAndBuildReview(attempt, questions);
  return res.status(200).json(responseFormatter.success('Attempt review fetched', {
    attempt: {
      ...attempt.toObject(),
      answers: serializeAnswersMap(attempt.answers)
    },
    ...scoring
  }));
};

// GET /api/v1/quizzes/attempts/:attemptId/result
const getAttemptResult = async (req, res) => {
  if (!isValidObjectId(req.params.attemptId)) throw new BadRequestError('Invalid attemptId');
  const attempt = await QuizAttempt.findById(req.params.attemptId);
  if (!attempt) throw new NotFoundError('Attempt not found');
  await ensureAttemptAccess(req, attempt);

  if (attempt.status === 'In Progress') {
    throw new BadRequestError('Test has not been submitted yet');
  }
  if (attempt.status === 'Abandoned') {
    throw new BadRequestError('Results and review are not available for abandoned attempts');
  }

  const questions = await loadAttemptQuestionsInOrder(attempt);
  const scoring = evaluateAndBuildReview(attempt, questions);

  res.status(200).json(responseFormatter.success('Result fetched', {
    attemptId: attempt._id,
    quizRef: attempt.quizRef,
    isDynamic: attempt.isDynamic,
    title: attempt.title,
    board: attempt.board,
    classLevel: attempt.classLevel,
    subject: attempt.subject,
    chapter: attempt.chapter,
    difficulty: attempt.difficulty,
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    ...scoring
  }));
};

// GET /api/v1/quizzes/attempts/history
const getAttemptHistory = async (req, res) => {
  const filter = {};
  if (isAdmin(req)) {
    if (req.query.studentId) {
      if (!isValidObjectId(req.query.studentId)) throw new BadRequestError('Invalid studentId');
      filter.studentRef = req.query.studentId;
    }
  } else if (isTeacherOrAdmin(req)) {
    const userId = getUserId(req);
    const ownedCourseIds = await Course.find({ teacherRef: userId }).distinct('_id');
    const quizOr = [{ createdBy: userId }];
    if (ownedCourseIds.length > 0) {
      quizOr.push({ courseRef: { $in: ownedCourseIds } });
    }
    const ownedQuizIds = await Quiz.find({ $or: quizOr }).distinct('_id');
    filter.quizRef = { $in: ownedQuizIds };
    if (req.query.studentId) {
      if (!isValidObjectId(req.query.studentId)) throw new BadRequestError('Invalid studentId');
      filter.studentRef = req.query.studentId;
    }
  } else {
    filter.studentRef = getUserId(req);
  }

  const board = normalizeBoard(req.query.board);
  if (board) filter.board = board;
  if (req.query.subject && String(req.query.subject).toLowerCase() !== 'all') {
    filter.subject = req.query.subject;
  }
  if (req.query.status && ['In Progress', 'Submitted', 'Auto-Submitted', 'Abandoned'].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const [attempts, total] = await Promise.all([
    QuizAttempt.find(filter)
      .select('-answers')
      .populate('quizRef', 'title board classLevel subject chapter')
      .populate(isTeacherOrAdmin(req) ? { path: 'studentRef', select: 'fullName email class' } : { path: 'studentRef', select: 'fullName' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    QuizAttempt.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    message: 'Attempt history fetched',
    count: attempts.length,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) || 1 },
    data: attempts
  });
};

module.exports = {
  generateDynamicTest,
  startDynamicTest,
  startQuiz,
  autoSave,
  autoSaveByAttempt,
  submitQuiz,
  submitByAttempt,
  getQuizResult,
  getAttemptById,
  getAttemptResult,
  getAttemptHistory
};
