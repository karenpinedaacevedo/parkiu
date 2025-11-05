const ParkingLayout = require('../database/models/ParkingLayout');

class ParkingLayoutRepository {
  constructor() {
    this.ParkingLayoutModel = null;
  }

  setModel(model) {
    this.ParkingLayoutModel = model || ParkingLayout;
  }

  async getActive() {
    const model = this.ParkingLayoutModel || ParkingLayout;
    return await model.findOne({ isActive: true }).sort({ createdDate: -1 }).lean();
  }

  async getAll(limit = 10) {
    const model = this.ParkingLayoutModel || ParkingLayout;
    return await model.find().sort({ createdDate: -1 }).limit(limit).lean();
  }

  async getById(id) {
    const model = this.ParkingLayoutModel || ParkingLayout;
    return await model.findById(id).lean();
  }

  async create(data) {
    const model = this.ParkingLayoutModel || ParkingLayout;
    const layout = new model(data);
    return await layout.save();
  }

  async update(id, data) {
    const model = this.ParkingLayoutModel || ParkingLayout;
    return await model.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  }

  async delete(id) {
    const model = this.ParkingLayoutModel || ParkingLayout;
    return await model.findByIdAndDelete(id);
  }

  async deactivateAll(userId) {
    const model = this.ParkingLayoutModel || ParkingLayout;
    return await model.updateMany(
      { isActive: true },
      { $set: { isActive: false, lastModifiedDate: new Date(), lastModifiedBy: userId } }
    );
  }

  async activate(id, userId) {
    const model = this.ParkingLayoutModel || ParkingLayout;
    return await model.findByIdAndUpdate(
      id,
      { $set: { isActive: true, lastModifiedDate: new Date(), lastModifiedBy: userId } },
      { new: true }
    ).lean();
  }
}

module.exports = ParkingLayoutRepository;
