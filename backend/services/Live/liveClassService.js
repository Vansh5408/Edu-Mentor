const LiveClass = require('../../models/Live/LiveClass');
const Attendance = require('../../models/Live/Attendance');
const Teacher = require('../../models/Teacher/Teacher');
const Student = require('../../models/Student/Student');
const AppError = require('../../utils/AppError');
const JitsiProvider = require('./JitsiProvider');


const getProvider = (name) => {
  if (name === 'Jitsi') return new JitsiProvider();
  
  return new JitsiProvider(); 
};

const createLiveClass = async (teacherId, data) => {
  const providerName = data.meetingProvider || 'Jitsi';
  const provider = getProvider(providerName);
  
  const meetingData = await provider.createMeeting({ title: data.title });

  const liveClass = await LiveClass.create({
    title: data.title,
    description: data.description,
    courseRef: data.courseRef,
    scheduledStartTime: data.scheduledStartTime,
    scheduledEndTime: data.scheduledEndTime,
    settings: data.settings,
    teacherRef: teacherId,
    meetingProvider: providerName,
    meetingId: meetingData.meetingId,
    meetingUrl: meetingData.meetingUrl,
    meetingPassword: meetingData.meetingPassword,
    status: 'Scheduled'
  });

  return liveClass;
};

const getTeacherLiveClasses = async (teacherId) => {
  return await LiveClass.find({ teacherRef: teacherId })
    .populate('courseRef', 'title')
    .sort({ scheduledStartTime: 1 });
};

const getStudentLiveClasses = async (courseIds) => {
  if (!Array.isArray(courseIds) || courseIds.length === 0) {
    return [];
  }
  return await LiveClass.find({ courseRef: { $in: courseIds } })
    .populate('courseRef', 'title')
    .populate({ path: 'teacherRef', model: Teacher, select: 'fullName name' })
    .sort({ scheduledStartTime: 1 });
};

const getLiveClassDetails = async (classId) => {
  const liveClass = await LiveClass.findById(classId)
    .populate('courseRef', 'title')
    .populate({ path: 'teacherRef', model: Teacher, select: 'fullName name' });
  if (!liveClass) throw new AppError('Live Class not found', 404);
  return liveClass;
};

const startLiveClass = async (classId, teacherId) => {
  const liveClass = await LiveClass.findOneAndUpdate(
    { _id: classId, teacherRef: teacherId },
    { status: 'Live', actualStartTime: new Date() },
    { returnDocument: 'after' }
  );
  if (!liveClass) throw new AppError('Live Class not found or unauthorized', 404);
  
  
  
  return liveClass;
};

const endLiveClass = async (classId, teacherId) => {
  const liveClass = await LiveClass.findOneAndUpdate(
    { _id: classId, teacherRef: teacherId },
    { status: 'Completed', actualEndTime: new Date() },
    { returnDocument: 'after' }
  );
  if (!liveClass) throw new AppError('Live Class not found or unauthorized', 404);
  return liveClass;
};

const joinSession = async (classId, studentId, reqInfo) => {
  const liveClass = await LiveClass.findById(classId);
  if (!liveClass) throw new AppError('Class not found', 404);
  if (liveClass.status !== 'Live') throw new AppError('Class is not currently live', 400);

  
  const attendance = await Attendance.findOneAndUpdate(
    { liveClassRef: classId, studentRef: studentId },
    {
      $set: { joinTime: new Date(), ipAddress: reqInfo.ip, device: reqInfo.userAgent },
      $unset: { leaveTime: 1 },
      $setOnInsert: { status: 'Present', attendanceDurationSeconds: 0 }
    },
    { upsert: true, returnDocument: 'after' }
  );

  return { liveClass, attendance };
};

const leaveSession = async (classId, studentId) => {
  const attendance = await Attendance.findOne({
    liveClassRef: classId,
    studentRef: studentId,
    leaveTime: null
  });
  if (attendance && attendance.joinTime) {
    const now = new Date();
    const elapsedSeconds = Math.max(0, Math.floor((now - attendance.joinTime) / 1000));
    await Attendance.findOneAndUpdate(
      { _id: attendance._id, leaveTime: null },
      {
        $set: { leaveTime: now },
        $inc: { attendanceDurationSeconds: elapsedSeconds }
      },
      { returnDocument: 'after' }
    );
  }
  return true;
};

const getAttendanceReport = async (classId, teacherId) => {
  const liveClass = await LiveClass.findOne({ _id: classId, teacherRef: teacherId });
  if (!liveClass) throw new AppError('Unauthorized', 403);
  
  return await Attendance.find({ liveClassRef: classId })
    .populate({ path: 'studentRef', model: Student, select: 'fullName name email' });
};

module.exports = {
  createLiveClass,
  getTeacherLiveClasses,
  getStudentLiveClasses,
  getLiveClassDetails,
  startLiveClass,
  endLiveClass,
  joinSession,
  leaveSession,
  getAttendanceReport
};
