const liveClassService = require('../services/Live/liveClassService');
const responseFormatter = require('../utils/responseFormatter');


const getLiveClasses = async (req, res) => {
  let classes;
  if (req.user.role === 'Teacher') {
    classes = await liveClassService.getTeacherLiveClasses(req.user.id);
  } else {
    
    
    classes = await liveClassService.getStudentLiveClasses([]); 
  }
  res.status(200).json(responseFormatter.success('Live classes fetched', classes));
};

const getLiveClassDetails = async (req, res) => {
  const liveClass = await liveClassService.getLiveClassDetails(req.params.id);
  res.status(200).json(responseFormatter.success('Live class details', liveClass));
};


const createLiveClass = async (req, res) => {
  const liveClass = await liveClassService.createLiveClass(req.user.id, req.body);
  res.status(201).json(responseFormatter.success('Live class scheduled', liveClass));
};

const startLiveClass = async (req, res) => {
  const liveClass = await liveClassService.startLiveClass(req.params.id, req.user.id);
  res.status(200).json(responseFormatter.success('Live class started', liveClass));
};

const endLiveClass = async (req, res) => {
  const liveClass = await liveClassService.endLiveClass(req.params.id, req.user.id);
  res.status(200).json(responseFormatter.success('Live class ended', liveClass));
};

const getAttendanceReport = async (req, res) => {
  const report = await liveClassService.getAttendanceReport(req.params.id, req.user.id);
  res.status(200).json(responseFormatter.success('Attendance report', report));
};


const joinSession = async (req, res) => {
  const reqInfo = { ip: req.ip, userAgent: req.headers['user-agent'] };
  const session = await liveClassService.joinSession(req.params.id, req.user.id, reqInfo);
  res.status(200).json(responseFormatter.success('Joined session', session));
};

const leaveSession = async (req, res) => {
  await liveClassService.leaveSession(req.params.id, req.user.id);
  res.status(200).json(responseFormatter.success('Left session'));
};

module.exports = {
  getLiveClasses,
  getLiveClassDetails,
  createLiveClass,
  startLiveClass,
  endLiveClass,
  getAttendanceReport,
  joinSession,
  leaveSession
};
