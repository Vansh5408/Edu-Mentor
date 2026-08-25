const courseService = require('../services/courseService');
const chapterService = require('../services/chapterService');
const topicService = require('../services/topicService');
const responseFormatter = require('../utils/responseFormatter');



const createCourse = async (req, res) => {
  const teacherId = req.user.id;
  const courseData = req.body;
  if (req.file) courseData.thumbnail = req.file.path; 

  const course = await courseService.createCourse(courseData, teacherId);
  res.status(201).json(responseFormatter.success('Course created successfully', course));
};

const getTeacherCourses = async (req, res) => {
  const courses = await courseService.getTeacherCourses(req.user.id);
  res.status(200).json(responseFormatter.success('Courses fetched', courses));
};

const getAllCourses = async (req, res) => {
  const result = await courseService.getAllCourses(req.query);
  res.status(200).json(responseFormatter.success('Courses fetched', result));
};

const getCourseDetails = async (req, res) => {
  const course = await courseService.getCourseDetails(req.params.id);
  res.status(200).json(responseFormatter.success('Course details fetched', course));
};

const updateCourse = async (req, res) => {
  const teacherId = req.user.id;
  const updateData = req.body;
  if (req.file) updateData.thumbnail = req.file.path;

  const course = await courseService.updateCourse(req.params.id, teacherId, updateData);
  res.status(200).json(responseFormatter.success('Course updated successfully', course));
};

const deleteCourse = async (req, res) => {
  await courseService.deleteCourse(req.params.id, req.user.id);
  res.status(200).json(responseFormatter.success('Course deleted successfully', null));
};



const createChapter = async (req, res) => {
  const chapter = await chapterService.createChapter(req.params.courseId, req.user.id, req.body);
  res.status(201).json(responseFormatter.success('Chapter created', chapter));
};

const getChaptersForCourse = async (req, res) => {
  
  const chapters = await chapterService.getChaptersForCourse(req.params.courseId);
  res.status(200).json(responseFormatter.success('Chapters fetched', chapters));
};

const updateChapter = async (req, res) => {
  const chapter = await chapterService.updateChapter(req.params.chapterId, req.params.courseId, req.user.id, req.body);
  res.status(200).json(responseFormatter.success('Chapter updated', chapter));
};

const deleteChapter = async (req, res) => {
  await chapterService.deleteChapter(req.params.chapterId, req.params.courseId, req.user.id);
  res.status(200).json(responseFormatter.success('Chapter deleted', null));
};



const createTopic = async (req, res) => {
  const topic = await topicService.createTopic(req.params.chapterId, req.user.id, req.body);
  res.status(201).json(responseFormatter.success('Topic created', topic));
};

const getTopicsForChapter = async (req, res) => {
  const topics = await topicService.getTopicsForChapter(req.params.chapterId);
  res.status(200).json(responseFormatter.success('Topics fetched', topics));
};

const updateTopic = async (req, res) => {
  const topic = await topicService.updateTopic(req.params.topicId, req.params.chapterId, req.user.id, req.body);
  res.status(200).json(responseFormatter.success('Topic updated', topic));
};

const deleteTopic = async (req, res) => {
  await topicService.deleteTopic(req.params.topicId, req.params.chapterId, req.user.id);
  res.status(200).json(responseFormatter.success('Topic deleted', null));
};

module.exports = {
  createCourse, getTeacherCourses, getAllCourses, getCourseDetails, updateCourse, deleteCourse,
  createChapter, getChaptersForCourse, updateChapter, deleteChapter,
  createTopic, getTopicsForChapter, updateTopic, deleteTopic
};
