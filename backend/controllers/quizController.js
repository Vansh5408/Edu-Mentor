const mongoose = require('mongoose');
const Quiz = require('../models/Quiz/Quiz');
const Question = require('../models/Quiz/Question');
const QuizAttempt = require('../models/Quiz/QuizAttempt');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/AppError');
const { _helpers } = require('./questionController');

const {
  getUserId,
  isTeacherOrAdmin,
  isAdmin,
  isValidObjectId,
  escapeRegex,
  normalizeBoard,
  normalizeClassLevel,
  normalizeDifficulty,
  stripQuestionAnswers,
  normalizeQuestionInput
} = _helpers;

const pickQuizFields = (body = {}) => {
  const allowed = {};
  if (body.title !== undefined) allowed.title = String(body.title).trim();
  if (body.description !== undefined) allowed.description = String(body.description).trim();
  if (body.board !== undefined) allowed.board = normalizeBoard(body.board) || 'CBSE';
  if (body.classLevel !== undefined || body.class !== undefined) {
    allowed.classLevel = normalizeClassLevel(body.classLevel ?? body.class);
  }
  if (body.subject !== undefined) allowed.subject = String(body.subject).trim();
  if (body.chapter !== undefined || body.chapterName !== undefined) {
    allowed.chapter = String(body.chapter || body.chapterName).trim();
  }
  if (body.courseRef !== undefined || body.courseId !== undefined) {
    const cid = body.courseRef ?? body.courseId;
    if (cid && !isValidObjectId(cid)) throw new BadRequestError('Invalid courseRef');
    allowed.courseRef = cid || undefined;
  }
  if (body.chapterRef !== undefined || body.chapterId !== undefined) {
    const cid = body.chapterRef ?? body.chapterId;
    if (cid && !isValidObjectId(cid)) throw new BadRequestError('Invalid chapterRef');
    allowed.chapterRef = cid || undefined;
  }
  if (body.topicRef !== undefined) {
    if (body.topicRef && !isValidObjectId(body.topicRef)) throw new BadRequestError('Invalid topicRef');
    allowed.topicRef = body.topicRef || undefined;
  }
  if (body.lessonRef !== undefined) {
    if (body.lessonRef && !isValidObjectId(body.lessonRef)) throw new BadRequestError('Invalid lessonRef');
    allowed.lessonRef = body.lessonRef || undefined;
  }
  if (Array.isArray(body.questionIds)) {
    const validIds = body.questionIds.filter((id) => isValidObjectId(id));
    allowed.questionIds = validIds;
  }
  if (body.duration !== undefined) allowed.duration = Math.max(1, Number(body.duration));
  if (body.passingMarks !== undefined) allowed.passingMarks = Math.max(0, Number(body.passingMarks));
  if (body.maximumMarks !== undefined) allowed.maximumMarks = Math.max(1, Number(body.maximumMarks));
  if (body.negativeMarking !== undefined) allowed.negativeMarking = Boolean(body.negativeMarking);
  if (body.negativeMarksPerQuestion !== undefined) {
    allowed.negativeMarksPerQuestion = Math.max(0, Number(body.negativeMarksPerQuestion));
  }
  if (body.shuffleQuestions !== undefined) allowed.shuffleQuestions = Boolean(body.shuffleQuestions);
  if (body.shuffleOptions !== undefined) allowed.shuffleOptions = Boolean(body.shuffleOptions);
  if (body.randomQuestionCount !== undefined) {
    allowed.randomQuestionCount = Math.max(0, Number(body.randomQuestionCount));
  }
  if (body.isDynamic !== undefined) allowed.isDynamic = Boolean(body.isDynamic);
  if (body.difficulty !== undefined) allowed.difficulty = normalizeDifficulty(body.difficulty) || 'Medium';
  if (body.instructions !== undefined) allowed.instructions = String(body.instructions);
  if (body.availableFrom !== undefined) allowed.availableFrom = body.availableFrom || undefined;
  if (body.availableUntil !== undefined) allowed.availableUntil = body.availableUntil || undefined;
  if (body.status !== undefined && ['Draft', 'Active', 'Closed'].includes(body.status)) {
    allowed.status = body.status;
  }
  if (body.published !== undefined || body.isPublished !== undefined) {
    const pub = Boolean(body.published ?? body.isPublished);
    allowed.published = pub;
    allowed.isPublished = pub;
    if (pub && (!allowed.status || allowed.status === 'Draft')) allowed.status = 'Active';
    if (!pub && allowed.status === undefined) allowed.status = 'Draft';
  }
  return allowed;
};

const getAllQuizzes = async (req, res) => {
  const teacherOrAdmin = isTeacherOrAdmin(req);
  const filter = {};

  if (!teacherOrAdmin) {
    filter.published = true;
    filter.status = 'Active';
  } else if (!isAdmin(req) && req.query.mine === 'true') {
    filter.createdBy = getUserId(req);
  } else if (!isAdmin(req) && req.query.published === 'false') {
    filter.published = false;
    filter.createdBy = getUserId(req);
  } else if (!isAdmin(req) && req.query.published === undefined) {
    // Teachers see all published quizzes plus their own drafts
    filter.$or = [{ published: true }, { createdBy: new mongoose.Types.ObjectId(getUserId(req)) }];
  }

  const board = normalizeBoard(req.query.board);
  if (board) filter.board = board;

  const classLevel = normalizeClassLevel(req.query.classLevel ?? req.query.class);
  if (classLevel) filter.classLevel = classLevel;

  if (req.query.subject && String(req.query.subject).toLowerCase() !== 'all') {
    filter.subject = new RegExp(`^${escapeRegex(String(req.query.subject).trim())}$`, 'i');
  }
  if (req.query.chapter && String(req.query.chapter).toLowerCase() !== 'all') {
    filter.chapter = new RegExp(`^${escapeRegex(String(req.query.chapter).trim())}$`, 'i');
  }

  const courseRef = req.query.courseRef || req.query.courseId;
  if (courseRef) {
    if (!isValidObjectId(courseRef)) throw new BadRequestError('Invalid courseId');
    filter.courseRef = courseRef;
  }

  const difficulty = normalizeDifficulty(req.query.difficulty);
  if (difficulty) filter.difficulty = difficulty;

  if (req.query.published === 'true') filter.published = true;
  if (req.query.published === 'false' && teacherOrAdmin) filter.published = false;

  if (req.query.search && String(req.query.search).trim()) {
    const rx = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$and = filter.$and || [];
    filter.$and.push({ $or: [{ title: rx }, { description: rx }, { subject: rx }, { chapter: rx }] });
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const [quizzes, total] = await Promise.all([
    Quiz.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Quiz.countDocuments(filter)
  ]);

  // Attach deduplicated question counts efficiently in one aggregation
  const quizIds = quizzes.map((q) => q._id);
  const counts = quizIds.length > 0
    ? await Question.aggregate([
        { $match: { quizRef: { $in: quizIds }, isActive: true } },
        { $group: { _id: '$quizRef', questionIds: { $addToSet: '$_id' } } }
      ])
    : [];
  const directIdsMap = new Map(
    counts.map((c) => [c._id.toString(), (c.questionIds || []).map((id) => id.toString())])
  );

  const enriched = quizzes.map((q) => {
    const uniqueIds = new Set((q.questionIds || []).map((id) => id.toString()));
    for (const dId of directIdsMap.get(q._id.toString()) || []) {
      uniqueIds.add(dId);
    }
    return {
      ...q,
      questionCount: uniqueIds.size
    };
  });

  res.status(200).json({
    success: true,
    message: 'Quizzes fetched',
    count: enriched.length,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) || 1 },
    data: enriched
  });
};

const createQuiz = async (req, res) => {
  const userId = getUserId(req);
  const data = pickQuizFields(req.body);
  if (!data.title) throw new BadRequestError('Quiz title is required');
  if (!data.duration) data.duration = 30;
  if (!data.maximumMarks) data.maximumMarks = 10;
  if (data.passingMarks === undefined) data.passingMarks = Math.ceil(data.maximumMarks * 0.4);

  const quiz = new Quiz({
    ...data,
    createdBy: userId,
    createdByRole: isAdmin(req) ? 'Admin' : 'Teacher'
  });
  await quiz.save();

  res.status(201).json(responseFormatter.success('Quiz created successfully', quiz));
};

const getQuizzesForCourse = async (req, res) => {
  if (!isValidObjectId(req.params.courseId)) {
    throw new BadRequestError('Invalid courseId');
  }
  const filter = { courseRef: req.params.courseId };
  if (!isTeacherOrAdmin(req)) {
    filter.status = 'Active';
    filter.published = true;
  } else if (!isAdmin(req)) {
    filter.$or = [{ status: 'Active', published: true }, { createdBy: getUserId(req) }];
  }
  const quizzes = await Quiz.find(filter).sort({ createdAt: -1 }).lean();
  res.status(200).json(responseFormatter.success('Quizzes fetched', quizzes));
};

const getQuizById = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new BadRequestError('Invalid quiz ID');
  }
  const quiz = await Quiz.findById(req.params.id).lean();
  if (!quiz) throw new NotFoundError('Quiz not found');

  const isPublished = quiz.published && quiz.status === 'Active';
  const isOwner = quiz.createdBy && String(quiz.createdBy) === String(getUserId(req));
  if (!isPublished && !isAdmin(req) && !isOwner) {
    throw new ForbiddenError('Quiz is not currently published');
  }

  const directQuestions = await Question.find({ quizRef: quiz._id, isActive: true }).select('_id').lean();
  const uniqueIds = new Set((quiz.questionIds || []).map((id) => id.toString()));
  for (const dq of directQuestions) {
    uniqueIds.add(dq._id.toString());
  }
  const questionCount = uniqueIds.size;

  res.status(200).json(responseFormatter.success('Quiz fetched', { ...quiz, questionCount }));
};

const updateQuiz = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new BadRequestError('Invalid quiz ID');
  }
  const existing = await Quiz.findById(req.params.id);
  if (!existing) throw new NotFoundError('Quiz not found');

  if (!isAdmin(req) && (!existing.createdBy || String(existing.createdBy) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to update this quiz');
  }

  const updates = pickQuizFields(req.body);
  if (updates.published === true && updates.status === undefined) {
    updates.status = 'Active';
  }
  if (updates.published !== undefined) {
    updates.isPublished = updates.published;
  }

  const quiz = await Quiz.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  res.status(200).json(responseFormatter.success('Quiz updated', quiz));
};

const deleteQuiz = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new BadRequestError('Invalid quiz ID');
  }
  const existing = await Quiz.findById(req.params.id);
  if (!existing) throw new NotFoundError('Quiz not found');

  if (!isAdmin(req) && (!existing.createdBy || String(existing.createdBy) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to delete this quiz');
  }

  await Quiz.findByIdAndDelete(req.params.id);
  // Delete only questions created directly inside this quiz (preserve shared Question Bank items)
  await Question.deleteMany({ quizRef: req.params.id });

  res.status(200).json(responseFormatter.success('Quiz deleted', null));
};

const addQuestion = async (req, res) => {
  if (!isValidObjectId(req.params.quizId)) {
    throw new BadRequestError('Invalid quizId');
  }
  const quiz = await Quiz.findById(req.params.quizId);
  if (!quiz) throw new NotFoundError('Quiz not found');

  if (!isAdmin(req) && (!quiz.createdBy || String(quiz.createdBy) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to modify this quiz');
  }

  // Link an existing Question Bank item if questionId is provided
  if (req.body.questionId) {
    if (!isValidObjectId(req.body.questionId)) throw new BadRequestError('Invalid questionId');
    const existingQ = await Question.findById(req.body.questionId);
    if (!existingQ) throw new NotFoundError('Question not found');
    if (
      !isAdmin(req) &&
      !existingQ.isActive &&
      (!existingQ.createdBy || String(existingQ.createdBy) !== String(getUserId(req)))
    ) {
      throw new ForbiddenError('Unauthorized to link this question');
    }
    await Quiz.findByIdAndUpdate(quiz._id, { $addToSet: { questionIds: existingQ._id } });
    return res.status(201).json(responseFormatter.success('Existing question linked to quiz', existingQ));
  }

  const data = normalizeQuestionInput(
    {
      ...req.body,
      board: req.body.board || quiz.board,
      classLevel: req.body.classLevel || quiz.classLevel,
      subject: req.body.subject || quiz.subject,
      chapter: req.body.chapter || quiz.chapter,
      courseRef: req.body.courseRef || quiz.courseRef,
      chapterRef: req.body.chapterRef || quiz.chapterRef,
      quizRef: quiz._id
    },
    getUserId(req),
    req.user?.role
  );

  const question = await Question.create(data);
  res.status(201).json(responseFormatter.success('Question added', question));
};

const getQuizQuestions = async (req, res) => {
  if (!isValidObjectId(req.params.quizId)) {
    throw new BadRequestError('Invalid quizId');
  }
  const quiz = await Quiz.findById(req.params.quizId).lean();
  if (!quiz) throw new NotFoundError('Quiz not found');

  const teacherOrAdmin = isTeacherOrAdmin(req);
  const isPublished = quiz.published && quiz.status === 'Active';
  const isOwner = quiz.createdBy && String(quiz.createdBy) === String(getUserId(req));
  if (!isPublished && !isAdmin(req) && !isOwner) {
    throw new ForbiddenError('Quiz is not currently published');
  }

  const queryOr = [{ quizRef: quiz._id }];
  if (Array.isArray(quiz.questionIds) && quiz.questionIds.length > 0) {
    queryOr.push({ _id: { $in: quiz.questionIds } });
  }

  const questions = await Question.find({ $or: queryOr, isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .lean();

  // Never leak answers or explanations to students!
  const safeQuestions = teacherOrAdmin ? questions : questions.map(stripQuestionAnswers);
  res.status(200).json(responseFormatter.success('Questions fetched', safeQuestions));
};

const updateQuestion = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new BadRequestError('Invalid question ID');
  }
  const existing = await Question.findById(req.params.id);
  if (!existing) throw new NotFoundError('Question not found');

  if (!isAdmin(req) && (!existing.createdBy || String(existing.createdBy) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to update this question');
  }

  const existingObj = existing.toObject();
  delete existingObj.correctAnswer;
  const merged = {
    ...existingObj,
    ...req.body,
    options: req.body.options ?? existing.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
    correctAnswer: req.body.correctAnswer
  };
  const normalized = normalizeQuestionInput(merged);
  const question = await Question.findByIdAndUpdate(
    req.params.id,
    { $set: normalized },
    { returnDocument: 'after', runValidators: true }
  );

  res.status(200).json(responseFormatter.success('Question updated', question));
};

const deleteQuestion = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new BadRequestError('Invalid question ID');
  }
  const existing = await Question.findById(req.params.id);
  if (!existing) throw new NotFoundError('Question not found');

  if (!isAdmin(req) && (!existing.createdBy || String(existing.createdBy) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to delete this question');
  }

  await Question.findByIdAndDelete(req.params.id);
  await Quiz.updateMany({ questionIds: req.params.id }, { $pull: { questionIds: req.params.id } });
  res.status(200).json(responseFormatter.success('Question deleted', null));
};

const getQuizAnalytics = async (req, res) => {
  if (!isValidObjectId(req.params.quizId)) {
    throw new BadRequestError('Invalid quizId');
  }
  const quiz = await Quiz.findById(req.params.quizId).lean();
  if (!quiz) throw new NotFoundError('Quiz not found');

  if (!isAdmin(req) && (!quiz.createdBy || String(quiz.createdBy) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to view analytics for this quiz');
  }

  const attempts = await QuizAttempt.find({ quizRef: quiz._id })
    .populate('studentRef', 'fullName email class')
    .sort({ createdAt: -1 })
    .lean();

  const submitted = attempts.filter((a) => ['Submitted', 'Auto-Submitted'].includes(a.status));
  const avgPercentage = submitted.length > 0
    ? Number((submitted.reduce((sum, a) => sum + (a.percentage || 0), 0) / submitted.length).toFixed(2))
    : 0;
  const passCount = submitted.filter((a) => a.passed).length;

  res.status(200).json(responseFormatter.success('Quiz analytics fetched', {
    quizId: quiz._id,
    title: quiz.title,
    totalAttempts: attempts.length,
    submittedAttempts: submitted.length,
    averagePercentage: avgPercentage,
    passRate: submitted.length > 0 ? Number(((passCount / submitted.length) * 100).toFixed(2)) : 0,
    attempts
  }));
};

module.exports = {
  getAllQuizzes,
  createQuiz,
  getQuizzesForCourse,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  addQuestion,
  getQuizQuestions,
  updateQuestion,
  deleteQuestion,
  getQuizAnalytics
};
