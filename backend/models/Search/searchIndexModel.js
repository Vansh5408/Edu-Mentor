const mongoose = require('mongoose');

const searchIndexSchema = new mongoose.Schema({
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },
  entityType: {
    type: String,
    enum: ['Course', 'Lesson', 'Quiz', 'Teacher', 'Resource'],
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  subject: {
    type: String,
    index: true
  },
  className: {
    type: String,
    index: true
  },
  difficulty: {
    type: String,
    index: true
  },
  language: {
    type: String,
    index: true
  },
  tags: [{
    type: String
  }],
  popularity: { 
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 0
  },
  thumbnail: {
    type: String
  },
  metadata: {
    
    type: mongoose.Schema.Types.Mixed
  }
}, { timestamps: true });


searchIndexSchema.index({
  title: 'text',
  description: 'text',
  subject: 'text',
  tags: 'text',
  className: 'text'
}, {
  weights: {
    title: 10,
    subject: 5,
    tags: 4,
    className: 3,
    description: 1
  },
  name: "GlobalTextIndex"
});

module.exports = mongoose.models.SearchIndex || mongoose.model('SearchIndex', searchIndexSchema);
