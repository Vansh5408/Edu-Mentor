const Parent = require('../../models/Parent/Parent');

class ParentRepository {
  async create(data) {
    return await Parent.create(data);
  }

  async findByEmail(email) {
    return await Parent.findOne({ email });
  }

  async findById(id) {
    return await Parent.findById(id);
  }

  async updateById(id, updateData) {
    return await Parent.findByIdAndUpdate(id, updateData, { returnDocument: 'after' });
  }
}

module.exports = new ParentRepository();
