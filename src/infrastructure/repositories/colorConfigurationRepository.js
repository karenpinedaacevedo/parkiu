const ColorConfiguration = require('../database/models/ColorConfiguration');

class ColorConfigurationRepository {
  constructor() {
    this.ColorConfigurationModel = null;
  }

  setModel(model) {
    this.ColorConfigurationModel = model || ColorConfiguration;
  }

  async getActive() {
    const model = this.ColorConfigurationModel || ColorConfiguration;
    return await model.findOne({ isActive: true }).lean();
  }

  async create(data) {
    const model = this.ColorConfigurationModel || ColorConfiguration;
    const config = new model(data);
    return await config.save();
  }

  async update(id, data) {
    const model = this.ColorConfigurationModel || ColorConfiguration;
    const config = await model.findById(id);
    if (!config) {
      throw new Error('Configuración no encontrada');
    }

    Object.assign(config, data);
    return await config.save();
  }

  async upsertActive(data) {
    const model = this.ColorConfigurationModel || ColorConfiguration;
    let config = await model.findOne({ isActive: true });
    
    if (!config) {
      config = new model({ ...data, isActive: true });
    } else {
      Object.assign(config, data);
    }
    
    return await config.save();
  }
}

module.exports = ColorConfigurationRepository;
