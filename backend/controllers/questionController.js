const mongoose = require('mongoose');
const Question = require('../models/Quiz/Question');
const aiProviderService = require('../services/aiProviderService');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../utils/AppError');
const logger = require('../utils/logger');

const VALID_BOARDS = ['CBSE', 'ICSE', 'State', 'General'];
const VALID_TYPES = [
  'Single Correct MCQ',
  'Multiple Correct MCQ',
  'True / False',
  'Assertion Reason'
];

const getUserId = (req) => req.user?.id || req.user?._id;
const getUserRole = (req) => String(req.user?.role || '').toLowerCase();
const isTeacherOrAdmin = (req) => ['teacher', 'admin'].includes(getUserRole(req));
const isAdmin = (req) => getUserRole(req) === 'admin';
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeBoard = (val) => {
  if (!val) return undefined;
  const upper = String(val).trim().toUpperCase();
  if (upper === 'ALL') return undefined;
  if (upper === 'CBSE' || upper === 'ICSE') return upper;
  if (upper === 'STATE') return 'State';
  if (upper === 'GENERAL') return 'General';
  return String(val).trim();
};

const normalizeClassLevel = (val) => {
  if (val === undefined || val === null) return undefined;
  const cleaned = String(val).replace(/^class\s*/i, '').trim();
  if (!cleaned || cleaned.toLowerCase() === 'all') return undefined;
  return cleaned;
};

const normalizeDifficulty = (val) => {
  if (!val) return undefined;
  const lower = String(val).trim().toLowerCase();
  if (lower === 'all') return undefined;
  if (lower === 'easy') return 'Easy';
  if (lower === 'medium') return 'Medium';
  if (lower === 'hard') return 'Hard';
  return undefined;
};

const normalizeQuestionType = (val) => {
  if (!val) return 'Single Correct MCQ';
  const raw = String(val).trim();
  if (VALID_TYPES.includes(raw)) return raw;
  const lower = raw.toLowerCase();
  if (['single_choice', 'mcq', 'single'].includes(lower)) return 'Single Correct MCQ';
  if (['multiple_choice', 'multi', 'multiple'].includes(lower)) return 'Multiple Correct MCQ';
  if (['true_false', 'tf', 'boolean'].includes(lower)) return 'True / False';
  if (['assertion_reason', 'ar'].includes(lower)) return 'Assertion Reason';
  return 'Single Correct MCQ';
};

const stripQuestionAnswers = (doc) => {
  const q = doc && typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete q.correctAnswer;
  delete q.explanation;
  if (Array.isArray(q.options)) {
    q.options = q.options.map((opt) => ({
      _id: opt._id,
      text: opt.text
    }));
  }
  return q;
};

const buildQuestionFilter = (params = {}, { includeInactive = false } = {}) => {
  const filter = {};

  if (!includeInactive) {
    filter.isActive = true;
    filter.status = 'Active';
  } else if (params.status && ['Draft', 'Active', 'Archived'].includes(params.status)) {
    filter.status = params.status;
  }

  const board = normalizeBoard(params.board);
  if (board) filter.board = board;

  const classLevel = normalizeClassLevel(params.classLevel ?? params.class);
  if (classLevel) filter.classLevel = classLevel;

  if (params.subject && String(params.subject).trim().toLowerCase() !== 'all') {
    filter.subject = new RegExp(`^${escapeRegex(String(params.subject).trim())}$`, 'i');
  }

  const chapterName = params.chapter || params.chapterName;
  if (chapterName && String(chapterName).trim().toLowerCase() !== 'all') {
    if (isValidObjectId(chapterName) && !params.chapterId && !params.chapterRef) {
      filter.chapterRef = new mongoose.Types.ObjectId(chapterName);
    } else {
      filter.chapter = new RegExp(`^${escapeRegex(String(chapterName).trim())}$`, 'i');
    }
  }

  const chapterRef = params.chapterId || params.chapterRef;
  if (chapterRef && String(chapterRef).trim().toLowerCase() !== 'all') {
    if (!isValidObjectId(chapterRef)) {
      throw new BadRequestError('Invalid chapterId');
    }
    filter.chapterRef = new mongoose.Types.ObjectId(chapterRef);
  }

  if (params.courseId || params.courseRef) {
    const cid = params.courseId || params.courseRef;
    if (!isValidObjectId(cid)) throw new BadRequestError('Invalid courseId');
    filter.courseRef = new mongoose.Types.ObjectId(cid);
  }

  if (params.subjectRef) {
    if (!isValidObjectId(params.subjectRef)) throw new BadRequestError('Invalid subjectRef');
    filter.subjectRef = new mongoose.Types.ObjectId(params.subjectRef);
  }

  if (params.quizRef) {
    if (!isValidObjectId(params.quizRef)) throw new BadRequestError('Invalid quizRef');
    filter.quizRef = new mongoose.Types.ObjectId(params.quizRef);
  }

  const difficulty = normalizeDifficulty(params.difficulty);
  if (difficulty) filter.difficulty = difficulty;

  if (params.questionType && String(params.questionType).trim().toLowerCase() !== 'all') {
    filter.questionType = normalizeQuestionType(params.questionType);
  }

  if (params.search && String(params.search).trim()) {
    const rx = new RegExp(escapeRegex(String(params.search).trim()), 'i');
    filter.$or = [{ questionText: rx }, { chapter: rx }, { subject: rx }, { topic: rx }];
  }

  return filter;
};

const normalizeQuestionInput = (body = {}, userId = null, userRole = 'Teacher') => {
  const questionText = body.questionText || body.text || body.question || body.content?.text;
  if (!questionText || !String(questionText).trim()) {
    throw new BadRequestError('questionText is required');
  }

  const rawOptions = body.options || body.content?.options;
  const rawCorrect = body.correctAnswer ?? body.content?.correctAnswer;

  if (!Array.isArray(rawOptions) || rawOptions.length < 2) {
    throw new BadRequestError('At least 2 options are required');
  }

  const options = rawOptions.map((opt, idx) => {
    if (typeof opt === 'string') {
      const text = opt.trim();
      const isCorrect =
        rawCorrect === idx ||
        (typeof rawCorrect === 'string' && rawCorrect.trim() === text) ||
        (typeof rawCorrect === 'string' &&
          rawCorrect.trim().length === 1 &&
          rawCorrect.trim().toUpperCase().charCodeAt(0) - 65 === idx) ||
        (Array.isArray(rawCorrect) && rawCorrect.includes(text));
      return { text, isCorrect: Boolean(isCorrect) };
    }
    if (opt && typeof opt === 'object' && opt.text !== undefined) {
      const text = String(opt.text).trim();
      let isCorrect = Boolean(opt.isCorrect);
      if (!isCorrect && rawCorrect !== undefined) {
        isCorrect =
          rawCorrect === idx ||
          String(rawCorrect).trim() === text ||
          (typeof rawCorrect === 'string' &&
            rawCorrect.trim().length === 1 &&
            rawCorrect.trim().toUpperCase().charCodeAt(0) - 65 === idx);
      }
      return { text, isCorrect };
    }
    throw new BadRequestError('Each option must be a string or { text, isCorrect } object');
  });

  if (options.some((o) => !o.text)) {
    throw new BadRequestError('Option text cannot be empty');
  }

  const correctOptions = options.filter((o) => o.isCorrect);
  if (correctOptions.length === 0) {
    throw new BadRequestError('At least one option must be marked as correct');
  }

  const board = normalizeBoard(body.board) || 'CBSE';
  if (!VALID_BOARDS.includes(board)) {
    throw new BadRequestError(`board must be one of: ${VALID_BOARDS.join(', ')}`);
  }

  const status = ['Draft', 'Active', 'Archived'].includes(body.status) ? body.status : 'Active';

  const parseFiniteNumber = (val, fieldName, { min = -Infinity } = {}) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num < min) {
      throw new BadRequestError(
        min === 0
          ? `${fieldName} must be a non-negative finite number`
          : `${fieldName} must be a finite number >= ${min}`
      );
    }
    return num;
  };

  const doc = {
    board,
    classLevel: normalizeClassLevel(body.classLevel ?? body.class) || '10',
    subject: body.subject ? String(body.subject).trim() : 'General',
    chapter: (body.chapter || body.chapterName) ? String(body.chapter || body.chapterName).trim() : 'General',
    topic: body.topic ? String(body.topic).trim() : undefined,
    questionText: String(questionText).trim(),
    questionType: normalizeQuestionType(body.questionType || body.type),
    options,
    correctAnswer: correctOptions[0].text,
    explanation: body.explanation ? String(body.explanation).trim() : '',
    difficulty: normalizeDifficulty(body.difficulty) || 'Medium',
    marks: body.marks !== undefined ? parseFiniteNumber(body.marks, 'marks', { min: 0 }) : 1,
    negativeMarks: body.negativeMarks !== undefined ? parseFiniteNumber(body.negativeMarks, 'negativeMarks', { min: 0 }) : 0,
    estimatedTime: body.estimatedTime !== undefined ? Math.max(5, parseFiniteNumber(body.estimatedTime, 'estimatedTime', { min: 0 })) : 60,
    tags: Array.isArray(body.tags) ? body.tags.map((t) => String(t).trim()).filter(Boolean) : [],
    image: body.image ? String(body.image).trim() : undefined,
    order: body.order !== undefined ? parseFiniteNumber(body.order, 'order') : 0,
    status,
    isActive: status === 'Active'
  };

  if (body.chapterRef || body.chapterId) {
    const ref = body.chapterRef || body.chapterId;
    if (!isValidObjectId(ref)) throw new BadRequestError('Invalid chapterRef');
    doc.chapterRef = ref;
  }
  if (body.courseRef || body.courseId) {
    const ref = body.courseRef || body.courseId;
    if (!isValidObjectId(ref)) throw new BadRequestError('Invalid courseRef');
    doc.courseRef = ref;
  }
  if (body.subjectRef) {
    if (!isValidObjectId(body.subjectRef)) throw new BadRequestError('Invalid subjectRef');
    doc.subjectRef = body.subjectRef;
  }
  if (body.classRef) {
    if (!isValidObjectId(body.classRef)) throw new BadRequestError('Invalid classRef');
    doc.classRef = body.classRef;
  }
  if (body.quizRef) {
    if (!isValidObjectId(body.quizRef)) throw new BadRequestError('Invalid quizRef');
    doc.quizRef = body.quizRef;
  }
  if (userId) {
    doc.createdBy = userId;
    doc.createdByRole = String(userRole).toLowerCase() === 'admin' ? 'Admin' : 'Teacher';
  }

  return doc;
};

exports.getCurriculumMeta = async (req, res, next) => {
  try {
    const baseMatch = { isActive: true, status: 'Active' };
    const board = normalizeBoard(req.query.board);
    if (board) baseMatch.board = board;
    const classLevel = normalizeClassLevel(req.query.classLevel ?? req.query.class);
    if (classLevel) baseMatch.classLevel = classLevel;
    if (req.query.subject && String(req.query.subject).toLowerCase() !== 'all') {
      baseMatch.subject = new RegExp(`^${escapeRegex(String(req.query.subject).trim())}$`, 'i');
    }

    const [boards, classes, subjects, chapters, difficultyCounts, totalQuestions] = await Promise.all([
      Question.distinct('board', { isActive: true, status: 'Active' }),
      Question.distinct('classLevel', baseMatch),
      Question.distinct('subject', baseMatch),
      Question.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: {
              board: '$board',
              classLevel: '$classLevel',
              subject: '$subject',
              chapter: '$chapter'
            },
            chapterRef: { $first: '$chapterRef' },
            count: { $sum: 1 },
            difficulties: { $addToSet: '$difficulty' }
          }
        },
        {
          $project: {
            _id: 0,
            board: '$_id.board',
            classLevel: '$_id.classLevel',
            subject: '$_id.subject',
            chapter: '$_id.chapter',
            chapterRef: 1,
            count: 1,
            difficulties: 1
          }
        },
        { $sort: { board: 1, classLevel: 1, subject: 1, chapter: 1 } }
      ]),
      Question.aggregate([
        { $match: baseMatch },
        { $group: { _id: '$difficulty', count: { $sum: 1 } } }
      ]),
      Question.countDocuments(baseMatch)
    ]);

    const difficulties = difficultyCounts.reduce((acc, row) => {
      if (row._id) acc[row._id] = row.count;
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      message: 'Curriculum metadata fetched',
      data: {
        boards: boards.length > 0 ? boards.sort() : ['CBSE', 'ICSE'],
        classes: classes.sort((a, b) => Number(a) - Number(b)),
        subjects: subjects.sort(),
        chapters,
        difficulties,
        totalQuestions
      }
    });
  } catch (error) {
    logger.error('Error fetching curriculum metadata:', error);
    next(error);
  }
};

exports.createQuestion = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const data = normalizeQuestionInput(req.body, userId, req.user?.role);
    const question = await Question.create(data);

    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      data: question
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(new BadRequestError(error.message));
    }
    logger.error('Error creating question:', error);
    next(error);
  }
};

exports.bulkCreateQuestions = async (req, res, next) => {
  try {
    const items = Array.isArray(req.body) ? req.body : req.body.questions;
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestError('questions array is required and must not be empty');
    }
    if (items.length > 200) {
      throw new BadRequestError('Maximum 200 questions can be created in one bulk request');
    }

    const userId = getUserId(req);
    const docs = items.map((item) => normalizeQuestionInput(item, userId, req.user?.role));
    const inserted = await Question.insertMany(docs, { ordered: true });

    res.status(201).json({
      success: true,
      message: `${inserted.length} questions created successfully`,
      count: inserted.length,
      data: inserted
    });
  } catch (error) {
    logger.error('Error bulk creating questions:', error);
    next(error);
  }
};

exports.searchQuestions = async (req, res, next) => {
  try {
    const teacherOrAdmin = isTeacherOrAdmin(req);
    const filter = buildQuestionFilter(req.query, { includeInactive: teacherOrAdmin });
    if (teacherOrAdmin && !isAdmin(req)) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { isActive: true, status: 'Active' },
          { createdBy: getUserId(req) }
        ]
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [questions, total] = await Promise.all([
      Question.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Question.countDocuments(filter)
    ]);

    const safeData = teacherOrAdmin ? questions : questions.map(stripQuestionAnswers);

    res.status(200).json({
      success: true,
      message: 'Questions fetched',
      count: safeData.length,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1
      },
      data: safeData
    });
  } catch (error) {
    logger.error('Error searching questions:', error);
    next(error);
  }
};

exports.getQuestionById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      throw new BadRequestError('Invalid question ID');
    }
    const question = await Question.findById(req.params.id).lean();
    if (!question) throw new NotFoundError('Question not found');

    const teacherOrAdmin = isTeacherOrAdmin(req);
    const isOwner = question.createdBy && String(question.createdBy) === String(getUserId(req));
    if (!question.isActive && !isAdmin(req) && !isOwner) {
      throw new NotFoundError('Question not found');
    }

    res.status(200).json({
      success: true,
      message: 'Question fetched',
      data: teacherOrAdmin ? question : stripQuestionAnswers(question)
    });
  } catch (error) {
    next(error);
  }
};

exports.updateQuestion = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      throw new BadRequestError('Invalid question ID');
    }

    const existing = await Question.findById(req.params.id);
    if (!existing) throw new NotFoundError('Question not found');

    const userId = String(getUserId(req) || '');
    if (!isAdmin(req) && (!existing.createdBy || String(existing.createdBy) !== userId)) {
      throw new ForbiddenError('You can only edit questions you created');
    }

    const merged = {
      board: req.body.board ?? existing.board,
      classLevel: req.body.classLevel ?? req.body.class ?? existing.classLevel,
      subject: req.body.subject ?? existing.subject,
      chapter: req.body.chapter ?? req.body.chapterName ?? existing.chapter,
      topic: req.body.topic ?? existing.topic,
      chapterRef: req.body.chapterRef ?? req.body.chapterId ?? existing.chapterRef,
      courseRef: req.body.courseRef ?? req.body.courseId ?? existing.courseRef,
      questionText: req.body.questionText ?? existing.questionText,
      questionType: req.body.questionType ?? existing.questionType,
      options: req.body.options ?? existing.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
      correctAnswer: req.body.correctAnswer,
      explanation: req.body.explanation ?? existing.explanation,
      difficulty: req.body.difficulty ?? existing.difficulty,
      marks: req.body.marks ?? existing.marks,
      negativeMarks: req.body.negativeMarks ?? existing.negativeMarks,
      estimatedTime: req.body.estimatedTime ?? existing.estimatedTime,
      tags: req.body.tags ?? existing.tags,
      image: req.body.image ?? existing.image,
      order: req.body.order ?? existing.order,
      status: req.body.status ?? existing.status
    };

    const normalized = normalizeQuestionInput(merged);
    const updated = await Question.findByIdAndUpdate(
      req.params.id,
      { $set: normalized },
      { returnDocument: 'after', runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Question updated successfully',
      data: updated
    });
  } catch (error) {
    logger.error('Error updating question:', error);
    next(error);
  }
};

exports.deleteQuestion = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      throw new BadRequestError('Invalid question ID');
    }

    const existing = await Question.findById(req.params.id);
    if (!existing) throw new NotFoundError('Question not found');

    const userId = String(getUserId(req) || '');
    if (!isAdmin(req) && (!existing.createdBy || String(existing.createdBy) !== userId)) {
      throw new ForbiddenError('You can only delete questions you created');
    }

    await Question.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Question deleted successfully',
      data: null
    });
  } catch (error) {
    logger.error('Error deleting question:', error);
    next(error);
  }
};

exports.generateAIQuestions = async (req, res, next) => {
  try {
    const {
      board = 'CBSE',
      classLevel = '10',
      subject,
      chapter,
      topic,
      bloomLevel,
      count = 5,
      difficulty = 'Medium',
      questionType = 'Single Correct MCQ'
    } = req.body;

    const targetTopic = topic || chapter;
    if (!subject || !targetTopic) {
      throw new BadRequestError('Subject and topic (or chapter) are required for AI generation');
    }

    const generated = await aiProviderService.generateQuestions({
      subject,
      topic: targetTopic,
      bloomLevel,
      count: Math.min(20, Math.max(1, Number(count) || 5)),
      difficulty: String(difficulty).toLowerCase(),
      questionType
    });

    const userId = getUserId(req);
    const docs = generated.map((q) =>
      normalizeQuestionInput(
        {
          board,
          classLevel,
          subject,
          chapter: chapter || targetTopic,
          topic: targetTopic,
          questionText: q.content?.text || q.questionText,
          options: q.content?.options || q.options,
          correctAnswer: q.content?.correctAnswer || q.correctAnswer,
          explanation: q.explanation,
          difficulty,
          questionType,
          status: 'Draft'
        },
        userId,
        req.user?.role
      )
    );

    const savedDrafts = await Question.insertMany(docs);

    res.status(201).json({
      success: true,
      message: `${savedDrafts.length} AI draft questions generated`,
      data: savedDrafts
    });
  } catch (error) {
    logger.error('Error in AI generation endpoint:', error);
    next(error);
  }
};

exports.importQuestions = async (req, res, next) => {
  try {
    const items = Array.isArray(req.body) ? req.body : req.body.questions;
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestError('Provide a non-empty questions array to import');
    }
    if (items.length > 500) {
      throw new BadRequestError('Maximum 500 questions can be imported in one request');
    }
    const userId = getUserId(req);
    const docs = items.map((item) => normalizeQuestionInput(item, userId, req.user?.role));
    const inserted = await Question.insertMany(docs, { ordered: false });

    res.status(201).json({
      success: true,
      message: `Imported ${inserted.length} questions successfully`,
      count: inserted.length,
      data: inserted
    });
  } catch (error) {
    logger.error('Error importing questions:', error);
    next(error);
  }
};

exports.exportQuestions = async (req, res, next) => {
  try {
    const filter = buildQuestionFilter(req.query, { includeInactive: true });
    if (!isAdmin(req)) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { isActive: true, status: 'Active' },
          { createdBy: getUserId(req) }
        ]
      });
    }
    const EXPORT_LIMIT = 1000;
    const [questions, total] = await Promise.all([
      Question.find(filter).sort({ board: 1, classLevel: 1, subject: 1, chapter: 1 }).limit(EXPORT_LIMIT).lean(),
      Question.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      message: `Exported ${questions.length} questions`,
      count: questions.length,
      total,
      truncated: total > questions.length,
      data: questions
    });
  } catch (error) {
    logger.error('Error exporting questions:', error);
    next(error);
  }
};

// Shared pure helpers exported for quiz controllers
exports._helpers = {
  getUserId,
  getUserRole,
  isTeacherOrAdmin,
  isAdmin,
  isValidObjectId,
  escapeRegex,
  normalizeBoard,
  normalizeClassLevel,
  normalizeDifficulty,
  normalizeQuestionType,
  stripQuestionAnswers,
  buildQuestionFilter,
  normalizeQuestionInput
};
