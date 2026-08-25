const lessonService = require('../services/lessonService');
const responseFormatter = require('../utils/responseFormatter');

const createLesson = async (req, res) => {
  const lesson = await lessonService.createLesson(req.user.id, req.body);
  res.status(201).json(responseFormatter.success('Lesson created successfully', lesson));
};

const getCourseLessons = async (req, res) => {
  const lessons = await lessonService.getCourseLessons(req.params.courseId);
  res.status(200).json(responseFormatter.success('Course lessons fetched', lessons));
};

const getLessonDetails = async (req, res) => {
  const lesson = await lessonService.getLessonDetails(req.params.id);
  res.status(200).json(responseFormatter.success('Lesson details fetched', lesson));
};

const updateLesson = async (req, res) => {
  const lesson = await lessonService.updateLesson(req.user.id, req.params.id, req.body);
  res.status(200).json(responseFormatter.success('Lesson updated', lesson));
};

const deleteLesson = async (req, res) => {
  await lessonService.deleteLesson(req.user.id, req.params.id);
  res.status(200).json(responseFormatter.success('Lesson deleted', null));
};

const uploadVideo = async (req, res) => {
  const videoData = {
    videoUrl: req.file ? req.file.path : req.body.videoUrl, 
    storageProvider: req.file ? 'Cloudinary' : 'External',
    duration: req.body.duration || 0,
    quality: req.body.quality || 'Auto'
  };
  const video = await lessonService.uploadVideo(req.user.id, req.params.id, videoData);
  res.status(201).json(responseFormatter.success('Video uploaded/linked successfully', video));
};

const uploadNotes = async (req, res) => {
  const notesData = {
    title: req.body.title || 'Lesson Notes',
    description: req.body.description || '',
    pdfUrl: req.file ? req.file.path : req.body.pdfUrl,
    fileSize: req.file ? `${(req.file.size / (1024 * 1024)).toFixed(2)} MB` : 'Unknown'
  };
  const notes = await lessonService.uploadNotes(req.user.id, req.params.id, notesData);
  res.status(201).json(responseFormatter.success('Notes uploaded successfully', notes));
};

module.exports = {
  createLesson, getCourseLessons, getLessonDetails, updateLesson, deleteLesson,
  uploadVideo, uploadNotes
};
