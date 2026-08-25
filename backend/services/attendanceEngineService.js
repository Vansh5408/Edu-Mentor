const EmployeeAttendance = require('../models/hr/EmployeeAttendance');
const LeaveRequest = require('../models/hr/LeaveRequest');

class AttendanceEngineService {
    
    async clockIn(organizationId, userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        
        return await EmployeeAttendance.findOneAndUpdate(
            { organizationId, userId, date: today },
            { 
                $setOnInsert: { status: 'Present' },
                $set: { clockInTime: new Date() } 
            },
            { upsert: true, new: true }
        );
    }

    async clockOut(organizationId, userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const record = await EmployeeAttendance.findOne({ organizationId, userId, date: today });
        if (!record || !record.clockInTime) throw new Error("Must clock in first");

        const clockOutTime = new Date();
        const hoursWorked = (clockOutTime - record.clockInTime) / (1000 * 60 * 60);

        record.clockOutTime = clockOutTime;
        record.totalHoursWorked = hoursWorked;
        await record.save();

        return record;
    }

    async submitLeaveRequest(organizationId, userId, data) {
        return await LeaveRequest.create({
            organizationId, userId, ...data
        });
    }

    async approveLeaveRequest(requestId, adminId) {
        const req = await LeaveRequest.findById(requestId);
        if (!req) throw new Error("Request not found");
        
        req.status = 'Approved';
        req.approvedBy = adminId;
        req.approvalDate = new Date();
        await req.save();

        
        return req;
    }
}

module.exports = new AttendanceEngineService();
