const CommunityService = require('../../services/Community/communityService');
const AIAssistantLayer = require('../../services/Community/aiAssistantLayer');

exports.getPosts = async (req, res, next) => {
  try {
    const { category, isSolved, subject, className, search, sortBy, page, limit } = req.query;
    
    const result = await CommunityService.getPosts(
      { category, isSolved, subject, className, search },
      sortBy,
      parseInt(page) || 1,
      parseInt(limit) || 10
    );

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

exports.getPostDetails = async (req, res, next) => {
  try {
    const result = await CommunityService.getPostDetails(req.params.id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

exports.createPost = async (req, res, next) => {
  try {
    const { title, content, category, className, subject, tags, images } = req.body;
    
    
    const duplicate = await AIAssistantLayer.detectDuplicate(title, category);
    if (duplicate && !req.query.force) {
      return res.status(409).json({
        success: false,
        message: 'A similar question already exists. Do you still want to post?',
        similarPostId: duplicate._id
      });
    }

    const post = await CommunityService.createPost({
      title,
      content,
      category,
      className,
      subject,
      tags,
      images,
      author: req.user.id,
      authorModel: req.user.role
    });

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

exports.addAnswer = async (req, res, next) => {
  try {
    const { content, attachments } = req.body;
    const postId = req.params.id;
    
    const answer = await CommunityService.createAnswer(postId, {
      content,
      attachments,
      author: req.user.id,
      authorModel: req.user.role,
      isTeacherAnswer: req.user.role === 'Teacher'
    });

    res.status(201).json({ success: true, data: answer });
  } catch (error) {
    next(error);
  }
};

exports.voteEntity = async (req, res, next) => {
  try {
    const { entityType, voteType } = req.body; 
    const entityId = req.params.id;

    const result = await CommunityService.voteEntity(
      req.user.id, 
      req.user.role,
      entityId,
      entityType,
      voteType
    );

    res.status(200).json({ success: true, message: result.message });
  } catch (error) {
    next(error);
  }
};

exports.acceptAnswer = async (req, res, next) => {
  try {
    const { postId } = req.body; 
    const answerId = req.params.id;

    const result = await CommunityService.acceptAnswer(postId, answerId, req.user.id);

    res.status(200).json({ success: true, message: result.message });
  } catch (error) {
    next(error);
  }
};

exports.askAIAssistant = async (req, res, next) => {
  try {
    const postId = req.params.id;
    
    const aiAnswer = await AIAssistantLayer.generateAIAnswer(postId, req.body.context);
    
    res.status(201).json({ success: true, data: aiAnswer });
  } catch (error) {
    next(error);
  }
};
