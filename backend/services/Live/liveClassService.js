const LiveClass = require('../../models/Live/LiveClass');
const Attendance = require('../../models/Live/Attendance');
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
    ...data,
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
  return await LiveClass.find({ courseRef: { $in: courseIds } })
    .populate('courseRef', 'title')
    .populate('teacherRef', 'name')
    .sort({ scheduledStartTime: 1 });
};

const getLiveClassDetails = async (classId) => {
  const liveClass = await LiveClass.findById(classId)
    .populate('courseRef', 'title')
    .populate('teacherRef', 'name');
  if (!liveClass) throw new AppError('Live Class not found', 404);
  return liveClass;
};

const startLiveClass = async (classId, teacherId) => {
  const liveClass = await LiveClass.findOneAndUpdate(
    { _id: classId, teacherRef: teacherId },
    { status: 'Live', actualStartTime: new Date() },
    { new: true }
  );
  if (!liveClass) throw new AppError('Live Class not found or unauthorized', 404);
  
  
  
  return liveClass;
};

const endLiveClass = async (classId, teacherId) => {
  const liveClass = await LiveClass.findOneAndUpdate(
    { _id: classId, teacherRef: teacherId },
    { status: 'Completed', actualEndTime: new Date() },
    { new: true }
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
    { joinTime: new Date(), ipAddress: reqInfo.ip, device: reqInfo.userAgent },
    { upsert: true, new: true }
  );

  return { liveClass, attendance };
};

const leaveSession = async (classId, studentId) => {
  const attendance = await Attendance.findOne({ liveClassRef: classId, studentRef: studentId });
  if (attendance) {
    attendance.leaveTime = new Date();
    attendance.attendanceDurationSeconds += Math.floor((attendance.leaveTime - attendance.joinTime) / 1000);
    await attendance.save();
  }
  return true;
};

const getAttendanceReport = async (classId, teacherId) => {
  const liveClass = await LiveClass.findOne({ _id: classId, teacherRef: teacherId });
  if (!liveClass) throw new AppError('Unauthorized', 403);
  
  return await Attendance.find({ liveClassRef: classId }).populate('studentRef', 'name email');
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
