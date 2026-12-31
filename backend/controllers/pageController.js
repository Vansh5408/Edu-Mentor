const Page = require('../models/Page');
const PageSection = require('../models/PageSection');
const Admin = require('../models/Admin/Admin');
const logger = require('../utils/logger');
const { NotFoundError, BadRequestError } = require('../utils/AppError');

exports.createPage = async (req, res, next) => {
  try {
    const { title, slug, description, status, seoMetadata, sections } = req.body;
    
    
    let sectionIds = [];
    if (sections && Array.isArray(sections)) {
      const createdSections = await PageSection.insertMany(sections);
      sectionIds = createdSections.map(s => s._id);
    }

    const page = new Page({
      title,
      slug,
      description,
      status,
      seoMetadata,
      sections: sectionIds,
      createdBy: req.user.id
    });

    if (status === 'published') {
      page.publishedAt = Date.now();
    }

    await page.save();
    res.status(201).json({ success: true, data: page });
  } catch (error) {
    logger.error('Error creating page:', error);
    next(error);
  }
};

exports.getPages = async (req, res, next) => {
  try {
    const pages = await Page.find()
      .select('-sections')
      .populate({ path: 'createdBy', model: Admin, select: 'fullName name email' });
    res.status(200).json({ success: true, data: pages });
  } catch (error) {
    logger.error('Error fetching pages:', error);
    next(error);
  }
};

exports.getPageBySlug = async (req, res, next) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug }).populate('sections');
    if (!page) {
      throw new NotFoundError('Page not found');
    }
    
    res.status(200).json({ success: true, data: page });
  } catch (error) {
    logger.error(`Error fetching page ${req.params.slug}:`, error);
    next(error);
  }
};

exports.updatePage = async (req, res, next) => {
  try {
    const { title, slug, description, status, seoMetadata, sections } = req.body;
    
    const page = await Page.findById(req.params.id);
    if (!page) {
      throw new NotFoundError('Page not found');
    }

    
    
    if (sections && Array.isArray(sections)) {
       
       await PageSection.deleteMany({ _id: { $in: page.sections } });
       const createdSections = await PageSection.insertMany(sections);
       page.sections = createdSections.map(s => s._id);
    }

    page.title = title || page.title;
    page.slug = slug || page.slug;
    page.description = description || page.description;
    page.seoMetadata = seoMetadata || page.seoMetadata;
    page.updatedBy = req.user.id;

    if (status && status !== page.status) {
      page.status = status;
      if (status === 'published') {
        page.publishedAt = Date.now();
      }
    }

    await page.save();
    res.status(200).json({ success: true, data: page });
  } catch (error) {
    logger.error(`Error updating page ${req.params.id}:`, error);
    next(error);
  }
};

exports.deletePage = async (req, res, next) => {
  try {
    const page = await Page.findById(req.params.id);
    if (!page) {
      throw new NotFoundError('Page not found');
    }
    
    if (page.sections && page.sections.length > 0) {
      await PageSection.deleteMany({ _id: { $in: page.sections } });
    }

    await page.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    logger.error(`Error deleting page ${req.params.id}:`, error);
    next(error);
  }
};
