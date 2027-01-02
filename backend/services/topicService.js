const Topic = require('../models/Topic/Topic');
const Chapter = require('../models/Chapter/Chapter');
const Course = require('../models/Course/Course');
const AppError = require('../utils/AppError');


const verifyChapterOwnership = async (chapterId, teacherId) => {
  const chapter = await Chapter.findById(chapterId).populate('courseRef');
  if (!chapter || !chapter.courseRef || chapter.courseRef.teacherRef.toString() !== String(teacherId)) {
    throw new AppError('Chapter not found or unauthorized', 404);
  }
  return chapter;
};

const createTopic = async (chapterId, teacherId, topicData) => {
  await verifyChapterOwnership(chapterId, teacherId);
  const topic = new Topic({ ...topicData, chapterRef: chapterId });
  await topic.save();
  
  await Chapter.findByIdAndUpdate(chapterId, { $push: { topics: topic._id } });
  return topic;
};

const getTopicsForChapter = async (chapterId) => {
  return await Topic.find({ chapterRef: chapterId }).sort({ sequenceNumber: 1 });
};

const updateTopic = async (topicId, chapterId, teacherId, updateData) => {
  await verifyChapterOwnership(chapterId, teacherId);
  const topic = await Topic.findOneAndUpdate(
    { _id: topicId, chapterRef: chapterId },
    { $set: updateData },
    { returnDocument: 'after', runValidators: true }
  );
  if (!topic) throw new AppError('Topic not found', 404);
  return topic;
};

const deleteTopic = async (topicId, chapterId, teacherId) => {
  await verifyChapterOwnership(chapterId, teacherId);
  const topic = await Topic.findOneAndDelete({ _id: topicId, chapterRef: chapterId });
  if (!topic) throw new AppError('Topic not found', 404);
  
  await Chapter.findByIdAndUpdate(chapterId, { $pull: { topics: topicId } });
  return topic;
};

module.exports = { createTopic, getTopicsForChapter, updateTopic, deleteTopic };
