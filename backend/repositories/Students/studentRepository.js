const Student = require('../../models/Student/Student');

class StudentRepository {
  async create(data) {
    return await Student.create(data);
  }

  async findByEmail(email) {
    return await Student.findOne({ email });
  }

  async findById(id) {
    return await Student.findById(id);
  }

  async updateById(id, data) {
    return await Student.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }
}

module.exports = new StudentRepository();
