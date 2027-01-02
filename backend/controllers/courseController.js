const mongoose = require('mongoose');
const Course = require('../models/Course/Course');
const Chapter = require('../models/Chapter/Chapter');
const Topic = require('../models/Topic/Topic');
const ClassModel = require('../models/Class/Class');
const Subject = require('../models/Subject/Subject');
const Lesson = require('../models/Lesson/Lesson');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/AppError');

const getUserId = (req) => req.user?.id || req.user?._id;
const isAdmin = (req) => String(req.user?.role || '').toLowerCase() === 'admin';
const isTeacherOrAdmin = (req) => ['teacher', 'admin'].includes(String(req.user?.role || '').toLowerCase());
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickCourseFields = (body = {}) => {
  const allowed = {};
  const keys = [
    'title', 'description', 'thumbnail', 'bannerImage', 'board',
    'classLevel', 'subject', 'classRef', 'subjectRef', 'difficultyLevel',
    'language', 'duration', 'status', 'published', 'isPublished'
  ];
  for (const k of keys) {
    if (body[k] !== undefined) allowed[k] = body[k];
  }
  if (allowed.published !== undefined || allowed.isPublished !== undefined) {
    const pub = Boolean(allowed.published ?? allowed.isPublished);
    allowed.published = pub;
    allowed.isPublished = pub;
    if (pub && (!allowed.status || allowed.status === 'Draft')) allowed.status = 'Published';
  }
  return allowed;
};

const getCurriculumCatalog = async (req, res) => {
  const classFilter = { status: 'Active' };
  const subjectFilter = { status: 'Active' };
  const courseFilter = { published: true, status: 'Published' };
  const chapterFilter = {};

  if (req.query.board && String(req.query.board).toLowerCase() !== 'all') {
    const board = String(req.query.board).toUpperCase();
    subjectFilter.board = board;
    courseFilter.board = board;
    chapterFilter.board = board;
  }
  if (req.query.classLevel && String(req.query.classLevel).toLowerCase() !== 'all') {
    const cls = String(req.query.classLevel).replace(/^class\s*/i, '').trim();
    const num = Number(cls);
    if (cls !== '' && !Number.isNaN(num)) {
      classFilter.number = num;
    }
    subjectFilter.classLevel = cls;
    courseFilter.classLevel = cls;
    chapterFilter.classLevel = cls;
  }
  if (req.query.subject && String(req.query.subject).toLowerCase() !== 'all') {
    const rx = new RegExp(`^${escapeRegex(String(req.query.subject).trim())}$`, 'i');
    subjectFilter.name = rx;
    courseFilter.subject = rx;
    chapterFilter.subject = rx;
  }

  const [classes, subjects, courses, chapters] = await Promise.all([
    ClassModel.find(classFilter).sort({ number: 1 }).lean(),
    Subject.find(subjectFilter).populate('classRef', 'name number').sort({ name: 1 }).lean(),
    Course.find(courseFilter).select('title board classLevel subject difficultyLevel totalChapters enrollmentCount thumbnail').sort({ board: 1, classLevel: 1, title: 1 }).lean(),
    Chapter.find(chapterFilter).sort({ board: 1, classLevel: 1, subject: 1, sequenceNumber: 1 }).lean()
  ]);

  res.status(200).json(responseFormatter.success('Curriculum fetched', {
    boards: ['CBSE', 'ICSE'],
    classes,
    subjects,
    courses,
    chapters
  }));
};

const getClasses = async (req, res) => {
  const filter = { status: 'Active' };
  if (req.query.number !== undefined && String(req.query.number).trim() !== '') {
    const num = Number(req.query.number);
    if (Number.isNaN(num)) throw new BadRequestError('Invalid class number');
    filter.number = num;
  }
  const classes = await ClassModel.find(filter).sort({ number: 1 }).lean();
  res.status(200).json(responseFormatter.success('Classes fetched', classes));
};

const getSubjects = async (req, res) => {
  const filter = { status: 'Active' };
  if (req.query.board && String(req.query.board).toLowerCase() !== 'all') {
    filter.board = String(req.query.board).toUpperCase();
  }
  if (req.query.classRef) {
    if (!isValidObjectId(req.query.classRef)) throw new BadRequestError('Invalid classRef');
    filter.classRef = req.query.classRef;
  }
  if (req.query.classLevel && String(req.query.classLevel).toLowerCase() !== 'all') {
    filter.classLevel = String(req.query.classLevel).replace(/^class\s*/i, '').trim();
  }
  const subjects = await Subject.find(filter).populate('classRef', 'name number').sort({ name: 1 }).lean();
  res.status(200).json(responseFormatter.success('Subjects fetched', subjects));
};

const createCourse = async (req, res) => {
  const teacherId = getUserId(req);
  const courseData = pickCourseFields(req.body);
  if (req.file) courseData.thumbnail = req.file.path;

  if (!courseData.title || !courseData.description) {
    throw new BadRequestError('title and description are required');
  }
  if (!courseData.classRef || !courseData.subjectRef) {
    throw new BadRequestError('classRef and subjectRef are required');
  }
  if (!isValidObjectId(courseData.classRef) || !isValidObjectId(courseData.subjectRef)) {
    throw new BadRequestError('Valid classRef and subjectRef ObjectIds are required');
  }

  // Verify classRef and subjectRef exist and fill denormalized fields
  const [cls, subj] = await Promise.all([
    ClassModel.findById(courseData.classRef).select('number').lean(),
    Subject.findById(courseData.subjectRef).select('name board').lean()
  ]);
  if (!cls) throw new NotFoundError('Referenced class not found');
  if (!subj) throw new NotFoundError('Referenced subject not found');
  if (!courseData.classLevel) courseData.classLevel = String(cls.number);
  if (!courseData.subject) courseData.subject = subj.name;
  if (!courseData.board && subj.board) courseData.board = subj.board;

  const course = await Course.create({ ...courseData, teacherRef: teacherId });
  res.status(201).json(responseFormatter.success('Course created successfully', course));
};

const getTeacherCourses = async (req, res) => {
  const filter = isAdmin(req) && req.query.all === 'true' ? {} : { teacherRef: getUserId(req) };
  const courses = await Course.find(filter)
    .populate('classRef', 'name number')
    .populate('subjectRef', 'name board')
    .sort({ createdAt: -1 })
    .lean();
  res.status(200).json(responseFormatter.success('Courses fetched', courses));
};

const getAllCourses = async (req, res) => {
  const { search, board, classLevel, subject, classRef, subjectRef, difficultyLevel, limit = 10, page = 1 } = req.query;
  const filter = {};

  if (isTeacherOrAdmin(req) && req.query.includeDrafts === 'true') {
    if (!isAdmin(req)) filter.teacherRef = getUserId(req);
  } else {
    filter.published = true;
    filter.status = 'Published';
  }

  if (board && String(board).toLowerCase() !== 'all') {
    filter.board = String(board).toUpperCase();
  }
  if (classLevel && String(classLevel).toLowerCase() !== 'all') {
    filter.classLevel = String(classLevel).replace(/^class\s*/i, '').trim();
  }
  if (subject && String(subject).toLowerCase() !== 'all') {
    filter.subject = new RegExp(`^${escapeRegex(String(subject).trim())}$`, 'i');
  }
  if (search && String(search).trim()) {
    const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { subject: rx }];
  }
  if (classRef) {
    if (!isValidObjectId(classRef)) throw new BadRequestError('Invalid classRef');
    filter.classRef = classRef;
  }
  if (subjectRef) {
    if (!isValidObjectId(subjectRef)) throw new BadRequestError('Invalid subjectRef');
    filter.subjectRef = subjectRef;
  }
  if (difficultyLevel && difficultyLevel !== 'All') filter.difficultyLevel = difficultyLevel;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate('teacherRef', 'fullName profileImage')
      .populate('classRef', 'name number')
      .populate('subjectRef', 'name board')
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 })
      .lean(),
    Course.countDocuments(filter)
  ]);

  res.status(200).json(responseFormatter.success('Courses fetched', {
    courses,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1
  }));
};

const getCourseDetails = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid course ID');
  const course = await Course.findById(req.params.id)
    .populate('teacherRef', 'fullName profileImage bio qualification')
    .populate('classRef', 'name number')
    .populate('subjectRef', 'name board')
    .lean();

  if (!course) throw new NotFoundError('Course not found');
  const isDraft = !course.published || course.status !== 'Published';
  const ownerId = course.teacherRef?._id || course.teacherRef;
  const isOwner = ownerId && String(ownerId) === String(getUserId(req));
  if (isDraft && !isAdmin(req) && !isOwner) {
    throw new NotFoundError('Course not found');
  }

  const [chapters, lessonsCount] = await Promise.all([
    Chapter.find({ courseRef: course._id }).sort({ sequenceNumber: 1 }).lean(),
    Lesson.countDocuments({ courseRef: course._id })
  ]);

  res.status(200).json(responseFormatter.success('Course details fetched', {
    ...course,
    chapters,
    totalChapters: chapters.length || course.totalChapters,
    totalLessons: lessonsCount
  }));
};

const verifyCourseWriteAccess = async (courseId, req) => {
  if (!isValidObjectId(courseId)) throw new BadRequestError('Invalid course ID');
  const course = await Course.findById(courseId);
  if (!course) throw new NotFoundError('Course not found');
  if (!isAdmin(req) && (!course.teacherRef || course.teacherRef.toString() !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to modify this course');
  }
  return course;
};

const updateCourse = async (req, res) => {
  await verifyCourseWriteAccess(req.params.id, req);
  const updateData = pickCourseFields(req.body);
  if (req.file) updateData.thumbnail = req.file.path;

  if (updateData.classRef !== undefined) {
    if (!isValidObjectId(updateData.classRef)) throw new BadRequestError('Invalid classRef');
    const cls = await ClassModel.findById(updateData.classRef).select('number').lean();
    if (!cls) throw new NotFoundError('Referenced class not found');
  }
  if (updateData.subjectRef !== undefined) {
    if (!isValidObjectId(updateData.subjectRef)) throw new BadRequestError('Invalid subjectRef');
    const subj = await Subject.findById(updateData.subjectRef).select('name board').lean();
    if (!subj) throw new NotFoundError('Referenced subject not found');
  }

  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { returnDocument: 'after', runValidators: true }
  );
  res.status(200).json(responseFormatter.success('Course updated successfully', course));
};

const deleteCourse = async (req, res) => {
  await verifyCourseWriteAccess(req.params.id, req);
  await Course.findByIdAndDelete(req.params.id);
  res.status(200).json(responseFormatter.success('Course deleted successfully', null));
};

// Chapters
const createChapter = async (req, res) => {
  const course = await verifyCourseWriteAccess(req.params.courseId, req);
  const seq = Number(req.body.sequenceNumber ?? req.body.order ?? 1);
  if (!req.body.title) throw new BadRequestError('Chapter title is required');

  const chapter = await Chapter.create({
    title: String(req.body.title).trim(),
    description: req.body.description,
    board: req.body.board || course.board,
    classLevel: req.body.classLevel || course.classLevel,
    subject: req.body.subject || course.subject,
    order: seq,
    sequenceNumber: seq,
    courseRef: course._id
  });
  await Course.findByIdAndUpdate(course._id, { $inc: { totalChapters: 1 } });
  res.status(201).json(responseFormatter.success('Chapter created', chapter));
};

const getChaptersForCourse = async (req, res) => {
  if (!isValidObjectId(req.params.courseId)) throw new BadRequestError('Invalid courseId');
  const course = await Course.findById(req.params.courseId).select('published status teacherRef').lean();
  if (!course) throw new NotFoundError('Course not found');
  const isDraft = !course.published || course.status !== 'Published';
  const isOwner = course.teacherRef && String(course.teacherRef) === String(getUserId(req));
  if (isDraft && !isAdmin(req) && !isOwner) {
    throw new NotFoundError('Course not found');
  }
  const chapters = await Chapter.find({ courseRef: req.params.courseId })
    .populate('topics', 'title sequenceNumber')
    .sort({ sequenceNumber: 1 })
    .lean();
  res.status(200).json(responseFormatter.success('Chapters fetched', chapters));
};

const updateChapter = async (req, res) => {
  await verifyCourseWriteAccess(req.params.courseId, req);
  if (!isValidObjectId(req.params.chapterId)) throw new BadRequestError('Invalid chapterId');

  const updates = {};
  for (const k of ['title', 'description', 'board', 'classLevel', 'subject', 'order', 'sequenceNumber']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  if (updates.order !== undefined && updates.sequenceNumber === undefined) updates.sequenceNumber = updates.order;
  if (updates.sequenceNumber !== undefined && updates.order === undefined) updates.order = updates.sequenceNumber;

  const chapter = await Chapter.findOneAndUpdate(
    { _id: req.params.chapterId, courseRef: req.params.courseId },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );
  if (!chapter) throw new NotFoundError('Chapter not found');
  res.status(200).json(responseFormatter.success('Chapter updated', chapter));
};

const deleteChapter = async (req, res) => {
  await verifyCourseWriteAccess(req.params.courseId, req);
  if (!isValidObjectId(req.params.chapterId)) throw new BadRequestError('Invalid chapterId');

  const chapter = await Chapter.findOneAndDelete({
    _id: req.params.chapterId,
    courseRef: req.params.courseId
  });
  if (!chapter) throw new NotFoundError('Chapter not found');
  await Course.findByIdAndUpdate(req.params.courseId, { $inc: { totalChapters: -1 } });
  res.status(200).json(responseFormatter.success('Chapter deleted', null));
};

// Topics
const verifyChapterWriteAccess = async (chapterId, req) => {
  if (!isValidObjectId(chapterId)) throw new BadRequestError('Invalid chapterId');
  const chapter = await Chapter.findById(chapterId).populate('courseRef');
  if (!chapter || !chapter.courseRef) throw new NotFoundError('Chapter not found');
  if (!isAdmin(req) && (!chapter.courseRef.teacherRef || chapter.courseRef.teacherRef.toString() !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to modify this chapter');
  }
  return chapter;
};

const createTopic = async (req, res) => {
  await verifyChapterWriteAccess(req.params.chapterId, req);
  if (!req.body.title) throw new BadRequestError('Topic title is required');
  const topic = await Topic.create({
    title: String(req.body.title).trim(),
    description: req.body.description,
    sequenceNumber: Number(req.body.sequenceNumber ?? 1),
    chapterRef: req.params.chapterId
  });
  await Chapter.findByIdAndUpdate(req.params.chapterId, { $push: { topics: topic._id } });
  res.status(201).json(responseFormatter.success('Topic created', topic));
};

const getTopicsForChapter = async (req, res) => {
  if (!isValidObjectId(req.params.chapterId)) throw new BadRequestError('Invalid chapterId');
  const topics = await Topic.find({ chapterRef: req.params.chapterId }).sort({ sequenceNumber: 1 }).lean();
  res.status(200).json(responseFormatter.success('Topics fetched', topics));
};

const updateTopic = async (req, res) => {
  await verifyChapterWriteAccess(req.params.chapterId, req);
  if (!isValidObjectId(req.params.topicId)) throw new BadRequestError('Invalid topicId');
  const updates = {};
  for (const k of ['title', 'description', 'sequenceNumber']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  const topic = await Topic.findOneAndUpdate(
    { _id: req.params.topicId, chapterRef: req.params.chapterId },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );
  if (!topic) throw new NotFoundError('Topic not found');
  res.status(200).json(responseFormatter.success('Topic updated', topic));
};

const deleteTopic = async (req, res) => {
  await verifyChapterWriteAccess(req.params.chapterId, req);
  if (!isValidObjectId(req.params.topicId)) throw new BadRequestError('Invalid topicId');
  const topic = await Topic.findOneAndDelete({ _id: req.params.topicId, chapterRef: req.params.chapterId });
  if (!topic) throw new NotFoundError('Topic not found');
  await Chapter.findByIdAndUpdate(req.params.chapterId, { $pull: { topics: topic._id } });
  res.status(200).json(responseFormatter.success('Topic deleted', null));
};

module.exports = {
  getCurriculumCatalog,
  getClasses,
  getSubjects,
  createCourse,
  getTeacherCourses,
  getAllCourses,
  getCourseDetails,
  updateCourse,
  deleteCourse,
  createChapter,
  getChaptersForCourse,
  updateChapter,
  deleteChapter,
  createTopic,
  getTopicsForChapter,
  updateTopic,
  deleteTopic
};
