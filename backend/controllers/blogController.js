const BlogPost = require('../models/BlogPost');
const BlogCategory = require('../models/BlogCategory');
const BlogTag = require('../models/BlogTag');
const Author = require('../models/Author');
const Admin = require('../models/Admin/Admin');
const Teacher = require('../models/Teacher/Teacher');
const logger = require('../utils/logger');
const { NotFoundError, BadRequestError } = require('../utils/AppError');

const hydrateAuthorUsers = async (posts) => {
  const list = Array.isArray(posts) ? posts : [posts];
  const userIds = [
    ...new Set(
      list
        .map((p) => p && p.author && p.author.user)
        .filter(Boolean)
        .map((id) => id.toString())
    ),
  ];
  if (userIds.length === 0) return posts;

  const [admins, teachers] = await Promise.all([
    Admin.find({ _id: { $in: userIds } }).select('fullName name profileImage').lean(),
    Teacher.find({ _id: { $in: userIds } }).select('fullName name profileImage').lean(),
  ]);
  const userMap = new Map([...admins, ...teachers].map((u) => [u._id.toString(), u]));

  for (const p of list) {
    if (p && p.author && p.author.user) {
      const uid = p.author.user.toString();
      const matched = userMap.get(uid);
      if (matched) {
        p.author.user = {
          _id: matched._id,
          name: matched.name || matched.fullName,
          fullName: matched.fullName || matched.name,
          profileImage: matched.profileImage || null,
        };
      }
    }
  }
  return posts;
};

exports.createPost = async (req, res, next) => {
  try {
    const { title, slug, excerpt, content, featuredImage, category, tags, status, seoMetadata } = req.body;
    
    
    const author = req.user.authorId || req.user.id; 
    
    let authorDoc = await Author.findOne({ user: req.user.id });
    if (!authorDoc) {
       authorDoc = await Author.create({ user: req.user.id });
    }

    const post = new BlogPost({
      title,
      slug,
      excerpt,
      content,
      featuredImage,
      category,
      tags,
      status,
      seoMetadata,
      author: authorDoc._id
    });

    if (status === 'published') {
      post.publishedAt = Date.now();
    }
    
    
    const wordCount = content.trim().split(/\s+/).length;
    post.readingTime = Math.ceil(wordCount / 200);

    await post.save();
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    logger.error('Error creating blog post:', error);
    next(error);
  }
};

exports.getPosts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, tag, status = 'published' } = req.query;
    const query = { status };

    if (category) query.category = category;
    if (tag) query.tags = tag;
    
    
    if (req.user && req.user.role === 'Admin' && req.query.all === 'true') {
        delete query.status;
    }

    const posts = await BlogPost.find(query)
      .populate('category', 'name slug')
      .populate('tags', 'name slug')
      .populate('author')
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    await hydrateAuthorUsers(posts);

    const count = await BlogPost.countDocuments(query);

    res.status(200).json({ 
      success: true, 
      data: posts,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (error) {
    logger.error('Error fetching blog posts:', error);
    next(error);
  }
};

exports.getPostBySlug = async (req, res, next) => {
  try {
    const post = await BlogPost.findOne({ slug: req.params.slug })
      .populate('category', 'name slug')
      .populate('tags', 'name slug')
      .populate('author');

    if (!post) {
      throw new NotFoundError('Blog post not found');
    }

    
    post.views += 1;
    await post.save();

    const serialized = post.toObject();
    await hydrateAuthorUsers(serialized);

    res.status(200).json({ success: true, data: serialized });
  } catch (error) {
    logger.error(`Error fetching blog post ${req.params.slug}:`, error);
    next(error);
  }
};

exports.updatePost = async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      throw new NotFoundError('Blog post not found');
    }

    const { title, slug, excerpt, content, featuredImage, category, tags, status, seoMetadata } = req.body;

    post.title = title || post.title;
    post.slug = slug || post.slug;
    post.excerpt = excerpt || post.excerpt;
    post.content = content || post.content;
    post.featuredImage = featuredImage !== undefined ? featuredImage : post.featuredImage;
    post.category = category || post.category;
    post.tags = tags || post.tags;
    post.seoMetadata = seoMetadata || post.seoMetadata;

    if (content) {
       const wordCount = content.trim().split(/\s+/).length;
       post.readingTime = Math.ceil(wordCount / 200);
    }

    if (status && status !== post.status) {
      post.status = status;
      if (status === 'published' && !post.publishedAt) {
        post.publishedAt = Date.now();
      }
    }

    await post.save();
    res.status(200).json({ success: true, data: post });
  } catch (error) {
    logger.error(`Error updating blog post ${req.params.id}:`, error);
    next(error);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      throw new NotFoundError('Blog post not found');
    }

    await post.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    logger.error(`Error deleting blog post ${req.params.id}:`, error);
    next(error);
  }
};


exports.getCategories = async (req, res, next) => {
    try {
        const categories = await BlogCategory.find();
        res.status(200).json({ success: true, data: categories });
    } catch(err) { next(err); }
};
exports.getTags = async (req, res, next) => {
    try {
        const tags = await BlogTag.find();
        res.status(200).json({ success: true, data: tags });
    } catch(err) { next(err); }
};
