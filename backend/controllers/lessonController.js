const mongoose = require('mongoose');
const Lesson = require('../models/Lesson/Lesson');
const Chapter = require('../models/Chapter/Chapter');
const Topic = require('../models/Topic/Topic');
const Course = require('../models/Course/Course');
const Video = require('../models/Video/Video');
const Notes = require('../models/Notes/Notes');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/AppError');

const getUserId = (req) => req.user?.id || req.user?._id;
const isAdmin = (req) => String(req.user?.role || '').toLowerCase() === 'admin';
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isSafeHttpUrl = (rawUrl) => {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const verifyTopicOwnership = async (topicId, req) => {
  if (!topicId || !isValidObjectId(topicId)) {
    if (isAdmin(req)) return { topic: null, chapter: null, course: null };
    throw new ForbiddenError('Unauthorized to modify lessons without a valid topic');
  }
  const topic = await Topic.findById(topicId).populate({
    path: 'chapterRef',
    populate: { path: 'courseRef' }
  });
  if (!topic) throw new NotFoundError('Topic not found');
  const course = topic.chapterRef?.courseRef;
  if (!isAdmin(req) && (!course || !course.teacherRef || String(course.teacherRef) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to modify lessons in this course');
  }
  return { topic, chapter: topic.chapterRef, course };
};

const createLesson = async (req, res) => {
  const { title, description, topicRef, sequenceNumber = 1, duration, content, isPreview, status } = req.body;
  if (!title || !topicRef) throw new BadRequestError('title and topicRef are required');
  if (!isValidObjectId(topicRef)) throw new BadRequestError('Invalid topicRef');

  const { chapter, course } = await verifyTopicOwnership(topicRef, req);

  const lesson = await Lesson.create({
    title: String(title).trim(),
    description,
    content,
    topicRef,
    chapterRef: chapter?._id,
    courseRef: course?._id,
    sequenceNumber: Number(sequenceNumber),
    duration: duration || '0m',
    isPreview: Boolean(isPreview),
    status: ['Draft', 'Published'].includes(status) ? status : 'Published'
  });

  await Topic.findByIdAndUpdate(topicRef, { $addToSet: { lessons: lesson._id } });
  res.status(201).json(responseFormatter.success('Lesson created successfully', lesson));
};

const getCourseLessons = async (req, res) => {
  if (!isValidObjectId(req.params.courseId)) throw new BadRequestError('Invalid courseId');
  const chapters = await Chapter.find({ courseRef: req.params.courseId }).select('_id').lean();
  const chapterIds = chapters.map((c) => c._id);
  const topics = await Topic.find({ chapterRef: { $in: chapterIds } }).select('_id').lean();
  const topicIds = topics.map((t) => t._id);

  const lessons = await Lesson.find({
    $or: [{ courseRef: req.params.courseId }, { topicRef: { $in: topicIds } }]
  })
    .populate('videoRef')
    .populate('notesRef')
    .sort({ sequenceNumber: 1 })
    .lean();

  res.status(200).json(responseFormatter.success('Course lessons fetched', lessons));
};

const getLessonDetails = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid lesson ID');
  const lesson = await Lesson.findById(req.params.id)
    .populate('videoRef')
    .populate('notesRef')
    .lean();
  if (!lesson) throw new NotFoundError('Lesson not found');
  res.status(200).json(responseFormatter.success('Lesson details fetched', lesson));
};

const updateLesson = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid lesson ID');
  const existing = await Lesson.findById(req.params.id);
  if (!existing) throw new NotFoundError('Lesson not found');
  await verifyTopicOwnership(existing.topicRef, req);

  const updates = {};
  for (const k of ['title', 'description', 'content', 'sequenceNumber', 'duration', 'isPreview', 'status']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  const lesson = await Lesson.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );
  res.status(200).json(responseFormatter.success('Lesson updated', lesson));
};

const deleteLesson = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid lesson ID');
  const existing = await Lesson.findById(req.params.id);
  if (!existing) throw new NotFoundError('Lesson not found');
  await verifyTopicOwnership(existing.topicRef, req);

  await Lesson.findByIdAndDelete(req.params.id);
  await Topic.findByIdAndUpdate(existing.topicRef, { $pull: { lessons: existing._id } });
  res.status(200).json(responseFormatter.success('Lesson deleted', null));
};

const uploadVideo = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid lesson ID');
  const existing = await Lesson.findById(req.params.id);
  if (!existing) throw new NotFoundError('Lesson not found');
  await verifyTopicOwnership(existing.topicRef, req);

  const videoUrl = req.file ? req.file.path : req.body.videoUrl;
  if (!videoUrl) throw new BadRequestError('Video file or videoUrl is required');
  if (!req.file && !isSafeHttpUrl(videoUrl)) {
    throw new BadRequestError('videoUrl must use http or https protocol');
  }

  const video = await Video.create({
    lessonRef: req.params.id,
    videoUrl,
    storageProvider: req.file ? 'Cloudinary' : 'External',
    duration: Number(req.body.duration) || 0,
    quality: req.body.quality || 'Auto'
  });
  await Lesson.findByIdAndUpdate(req.params.id, { $set: { videoRef: video._id } });
  res.status(201).json(responseFormatter.success('Video uploaded/linked successfully', video));
};

const uploadNotes = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid lesson ID');
  const existing = await Lesson.findById(req.params.id);
  if (!existing) throw new NotFoundError('Lesson not found');
  await verifyTopicOwnership(existing.topicRef, req);

  const pdfUrl = req.file ? req.file.path : req.body.pdfUrl;
  if (!pdfUrl) throw new BadRequestError('Notes file or pdfUrl is required');
  if (!req.file && !isSafeHttpUrl(pdfUrl)) {
    throw new BadRequestError('pdfUrl must use http or https protocol');
  }

  const notes = await Notes.create({
    lessonRef: req.params.id,
    title: req.body.title || 'Lesson Notes',
    description: req.body.description || '',
    pdfUrl,
    fileSize: req.file ? `${(req.file.size / (1024 * 1024)).toFixed(2)} MB` : 'Unknown',
    uploadedBy: getUserId(req)
  });
  await Lesson.findByIdAndUpdate(req.params.id, { $set: { notesRef: notes._id } });
  res.status(201).json(responseFormatter.success('Notes uploaded successfully', notes));
};

module.exports = {
  createLesson,
  getCourseLessons,
  getLessonDetails,
  updateLesson,
  deleteLesson,
  uploadVideo,
  uploadNotes
};
