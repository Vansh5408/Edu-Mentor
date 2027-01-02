const Teacher = require('../../models/Teacher/Teacher');

class TeacherRepository {
  async create(data) {
    return await Teacher.create(data);
  }

  async findByEmail(email) {
    return await Teacher.findOne({ email });
  }

  async findById(id) {
    return await Teacher.findById(id);
  }

  async updateById(id, data) {
    return await Teacher.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }
}

module.exports = new TeacherRepository();
