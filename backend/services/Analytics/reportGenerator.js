const Report = require('../../models/Analytics/reportModel');
const crypto = require('crypto');

class ReportGenerator {
    static async requestReport(userId, userModel, type, format, parameters) {
    const report = await Report.create({
      generatedBy: userId,
      userModel,
      type,
      format,
      parameters,
      status: 'Processing'
    });

    
    this._processReportMock(report._id);

    return report;
  }

  static async _processReportMock(reportId) {
    setTimeout(async () => {
      try {
        const mockUrl = `https://storage.edumentor.com/reports/${reportId}.csv`;
        await Report.findByIdAndUpdate(reportId, {
          status: 'Completed',
          fileUrl: mockUrl
        });
      } catch (err) {
        console.error('Mock report generation failed', err);
      }
    }, 2000); 
  }

  static async getUserReports(userId) {
    return Report.find({ generatedBy: userId }).sort({ createdAt: -1 });
  }
}

module.exports = ReportGenerator;
