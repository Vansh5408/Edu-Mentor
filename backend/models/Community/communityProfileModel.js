const mongoose = require('mongoose');

const communityProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'userModel',
    required: true,
    unique: true
  },
  userModel: {
    type: String,
    required: true,
    enum: ['Student', 'Teacher']
  },
  reputation: {
    type: Number,
    default: 0
  },
  answersGiven: {
    type: Number,
    default: 0
  },
  answersAccepted: {
    type: Number,
    default: 0
  },
  questionsAsked: {
    type: Number,
    default: 0
  },
  badges: [{
    name: String,
    awardedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.models.CommunityProfile || mongoose.model('CommunityProfile', communityProfileSchema);
