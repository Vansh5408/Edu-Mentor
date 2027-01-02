const ParentStudentRelation = require('../../models/Parent/ParentStudentRelation');
const Student = require('../../models/Student/Student');
const QuizResult = require('../../models/Quiz/QuizResult');
const Attendance = require('../../models/Live/Attendance');
const StudentGamificationProfile = require('../../models/Gamification/StudentGamificationProfile');
const AppError = require('../../utils/AppError');

const linkStudent = async (parentId, studentEmail, relationType) => {
  const normalizedEmail = String(studentEmail || '').trim().toLowerCase();
  const student = await Student.findOne({ email: normalizedEmail });
  if (!student) throw new AppError('Student not found', 404);

  const existing = await ParentStudentRelation.findOne({ parentRef: parentId, studentRef: student._id });
  if (existing) throw new AppError('Link already exists or is pending', 400);

  return await ParentStudentRelation.create({
    parentRef: parentId,
    studentRef: student._id,
    relationType,
    approvalStatus: 'Pending'
  });
};

const getChildren = async (parentId) => {
  const relations = await ParentStudentRelation.find({ parentRef: parentId, approvalStatus: 'Approved' })
    .populate({
      path: 'studentRef',
      model: Student,
      select: 'fullName name email profileImage class schoolName'
    });
    
  return relations.map(r => r.studentRef).filter(Boolean);
};


const verifyParentAccess = async (parentId, studentId) => {
  const relation = await ParentStudentRelation.findOne({ parentRef: parentId, studentRef: studentId, approvalStatus: 'Approved' });
  if (!relation) throw new AppError('Unauthorized access to this student', 403);
  return true;
};

const getStudentPerformance = async (parentId, studentId) => {
  await verifyParentAccess(parentId, studentId);

  const quizzes = await QuizResult.find({ studentRef: studentId }).sort({ createdAt: -1 }).limit(10);
  const averageScore = quizzes.length > 0
    ? Number(
        (
          quizzes.reduce((acc, q) => {
            const pct = typeof q.percentage === 'number'
              ? q.percentage
              : (q.maximumMarks ? (q.marks / q.maximumMarks) * 100 : 0);
            return acc + pct;
          }, 0) / quizzes.length
        ).toFixed(1)
      )
    : 0;
  
  
  const gamification = await StudentGamificationProfile.findOne({ studentRef: studentId });

  
  const attendance = await Attendance.countDocuments({ studentRef: studentId });

  return {
    quizzes,
    averageScore,
    totalXP: gamification?.totalXP || 0,
    currentLevel: gamification?.currentLevel || 1,
    classesAttended: attendance
  };
};

module.exports = {
  linkStudent,
  getChildren,
  getStudentPerformance
};
