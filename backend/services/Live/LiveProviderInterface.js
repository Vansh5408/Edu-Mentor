class LiveProviderInterface {
    async createMeeting(options) {
    throw new Error('createMeeting() must be implemented');
  }

    async deleteMeeting(meetingId) {
    throw new Error('deleteMeeting() must be implemented');
  }
}

module.exports = LiveProviderInterface;
