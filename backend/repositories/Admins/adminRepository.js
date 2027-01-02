const Admin = require('../../models/Admin/Admin');

class AdminRepository {
  async create(data) {
    return await Admin.create(data);
  }

  async findByEmail(email) {
    return await Admin.findOne({ email });
  }

  async findById(id) {
    return await Admin.findById(id);
  }

  async updateById(id, data) {
    return await Admin.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }
}

module.exports = new AdminRepository();
