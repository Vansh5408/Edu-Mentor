const NavigationMenu = require('../models/NavigationMenu');
const logger = require('../utils/logger');
const { NotFoundError } = require('../utils/AppError');

exports.createMenu = async (req, res, next) => {
  try {
    const menu = await NavigationMenu.create(req.body);
    res.status(201).json({ success: true, data: menu });
  } catch (error) {
    logger.error('Error creating navigation menu:', error);
    next(error);
  }
};

exports.getMenus = async (req, res, next) => {
  try {
    const menus = await NavigationMenu.find();
    res.status(200).json({ success: true, data: menus });
  } catch (error) {
    logger.error('Error fetching navigation menus:', error);
    next(error);
  }
};

exports.getMenuByName = async (req, res, next) => {
  try {
    const menu = await NavigationMenu.findOne({ name: req.params.name, status: 'active' });
    if (!menu) {
      throw new NotFoundError('Menu not found');
    }
    res.status(200).json({ success: true, data: menu });
  } catch (error) {
    logger.error(`Error fetching menu ${req.params.name}:`, error);
    next(error);
  }
};

exports.updateMenu = async (req, res, next) => {
  try {
    const menu = await NavigationMenu.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!menu) {
      throw new NotFoundError('Menu not found');
    }
    res.status(200).json({ success: true, data: menu });
  } catch (error) {
    logger.error(`Error updating menu ${req.params.id}:`, error);
    next(error);
  }
};

exports.deleteMenu = async (req, res, next) => {
  try {
    const menu = await NavigationMenu.findByIdAndDelete(req.params.id);
    if (!menu) {
      throw new NotFoundError('Menu not found');
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    logger.error(`Error deleting menu ${req.params.id}:`, error);
    next(error);
  }
};
