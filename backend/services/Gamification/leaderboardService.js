const StudentGamificationProfile = require('../../models/Gamification/StudentGamificationProfile');

const getGlobalLeaderboard = async (limit = 10) => {
  const parsed = Number(limit);
  const safeLimit = Number.isFinite(parsed) && parsed > 0 ? Math.min(Math.floor(parsed), 100) : 10;

  return await StudentGamificationProfile.aggregate([
    { $sort: { totalXP: -1 } },
    { $limit: safeLimit },
    {
      $lookup: {
        from: 'students',
        localField: 'studentRef',
        foreignField: '_id',
        as: 'student'
      }
    },
    { $unwind: '$student' },
    {
      $project: {
        _id: 1,
        totalXP: 1,
        currentLevel: 1,
        'student.fullName': 1,
        'student.name': 1,
        'student.profileImage': 1
      }
    }
  ]);
};

const getStudentRank = async (studentId) => {
  const profile = await StudentGamificationProfile.findOne({ studentRef: studentId });
  if (!profile) return null;

  const rank = await StudentGamificationProfile.countDocuments({ totalXP: { $gt: profile.totalXP } });
  return rank + 1;
};

module.exports = {
  getGlobalLeaderboard,
  getStudentRank
};
