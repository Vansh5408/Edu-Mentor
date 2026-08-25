const crypto = require('crypto');
const LiveProviderInterface = require('./LiveProviderInterface');

class JitsiProvider extends LiveProviderInterface {
  async createMeeting(options) {
    
    
    const uniqueHash = crypto.randomBytes(8).toString('hex');
    const meetingId = `EduMentor-${uniqueHash}`;
    const meetingUrl = `https://meet.jit.si/${meetingId}`;

    return {
      meetingId,
      meetingUrl,
      meetingPassword: '' 
    };
  }

  async deleteMeeting(meetingId) {
    
    return true;
  }
}

module.exports = JitsiProvider;
