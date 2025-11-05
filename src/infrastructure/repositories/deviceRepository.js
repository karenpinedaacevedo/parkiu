const Device = require('../database/models/Device');

/**
 * Repositorio para gestión de dispositivos IoT
 * Maneja la persistencia y consultas de dispositivos
 */
class DeviceRepository {
  constructor() {
    this.model = Device;
  }

  /**
   * Crea un nuevo dispositivo
   */
  async create(deviceData) {
    try {
      const device = new this.model(deviceData);
      await device.save();
      return device;
    } catch (error) {
      if (error.code === 11000) {
        throw new Error(`Device with ID ${deviceData.deviceId} already exists`);
      }
      throw error;
    }
  }

  /**
   * Busca un dispositivo por su ID único
   */
  async findByDeviceId(deviceId) {
    const device = await this.model.findOne({ deviceId }).populate('assignedCells');
    
    if (!device) {
      throw new Error(`Device ${deviceId} not found`);
    }
    
    return device;
  }

  /**
   * Busca un dispositivo por su _id de MongoDB
   */
  async findById(id) {
    const device = await this.model.findById(id).populate('assignedCells');
    
    if (!device) {
      throw new Error(`Device with ID ${id} not found`);
    }
    
    return device;
  }

  /**
   * Obtiene todos los dispositivos con filtros opcionales
   */
  async findAll(filters = {}) {
    const query = { isActive: true, ...filters };
    
    return await this.model.find(query)
      .populate('assignedCells')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 });
  }

  /**
   * Alias para findAll (compatibilidad)
   */
  async getAll(filters = {}) {
    return await this.findAll(filters);
  }

  /**
   * Obtiene dispositivos por tipo
   */
  async findByType(type) {
    return await this.model.find({ type, isActive: true })
      .populate('assignedCells')
      .sort({ name: 1 });
  }

  /**
   * Obtiene dispositivos por estado
   */
  async findByStatus(status) {
    return await this.model.find({ status, isActive: true })
      .populate('assignedCells')
      .sort({ 'health.lastHeartbeat': -1 });
  }

  /**
   * Obtiene dispositivos por zona
   */
  async findByZone(zone) {
    return await this.model.find({ 
      'location.zone': zone, 
      isActive: true 
    }).populate('assignedCells');
  }

  /**
   * Actualiza un dispositivo
   */
  async update(deviceId, updateData) {
    const device = await this.findByDeviceId(deviceId);
    
    Object.assign(device, updateData);
    device.updatedAt = new Date();
    
    await device.save();
    
    return device;
  }

  /**
   * Actualiza la configuración de un dispositivo
   */
  async updateConfiguration(deviceId, configData) {
    // Intentar buscar primero por _id (ObjectId), luego por deviceId (string)
    let device;
    try {
      device = await this.findById(deviceId);
    } catch (err) {
      device = await this.findByDeviceId(deviceId);
    }
    
    // Actualizar solo los campos proporcionados (merge profundo)
    Object.keys(configData).forEach(key => {
      if (typeof configData[key] === 'object' && !Array.isArray(configData[key]) && configData[key] !== null) {
        // Si es un objeto, hacer merge profundo
        device.configuration[key] = {
          ...device.configuration[key],
          ...configData[key]
        };
      } else {
        // Si es primitivo, actualizar directamente
        device.configuration[key] = configData[key];
      }
    });
    
    device.markModified('configuration'); // Importante para subdocumentos Mixed
    device.updatedAt = new Date();
    await device.save();
    
    return device;
  }

  /**
   * Asigna celdas a un dispositivo
   */
  async assignCells(deviceId, cellIds) {
    const device = await this.findByDeviceId(deviceId);
    
    device.assignedCells = cellIds;
    await device.save();
    
    return await device.populate('assignedCells');
  }

  /**
   * Agrega celdas adicionales a un dispositivo
   */
  async addCells(deviceId, cellIds) {
    const device = await this.findByDeviceId(deviceId);
    
    const newCellIds = cellIds.filter(
      id => !device.assignedCells.includes(id)
    );
    
    device.assignedCells.push(...newCellIds);
    await device.save();
    
    return await device.populate('assignedCells');
  }

  /**
   * Elimina celdas de un dispositivo
   */
  async removeCells(deviceId, cellIds) {
    const device = await this.findByDeviceId(deviceId);
    
    device.assignedCells = device.assignedCells.filter(
      id => !cellIds.includes(id.toString())
    );
    
    await device.save();
    
    return await device.populate('assignedCells');
  }

  /**
   * Actualiza el heartbeat de un dispositivo
   */
  async updateHeartbeat(deviceId) {
    const device = await this.findByDeviceId(deviceId);
    await device.updateHeartbeat();
    return device;
  }

  /**
   * Reporta un error en el dispositivo
   */
  async reportError(deviceId, errorMessage, errorCode) {
    const device = await this.findByDeviceId(deviceId);
    await device.reportError(errorMessage, errorCode);
    return device;
  }

  /**
   * Registra una detección realizada por el dispositivo
   */
  async recordDetection(deviceId) {
    const device = await this.findByDeviceId(deviceId);
    await device.recordDetection();
    return device;
  }

  /**
   * Actualiza el estado de un dispositivo
   */
  async updateStatus(deviceId, status) {
    const device = await this.findByDeviceId(deviceId);
    
    device.status = status;
    device.updatedAt = new Date();
    
    await device.save();
    
    return device;
  }

  /**
   * Actualiza las credenciales de un dispositivo
   */
  async updateCredentials(deviceId, credentials) {
    const device = await this.findByDeviceId(deviceId);
    
    device.credentials = {
      ...device.credentials,
      ...credentials
    };
    
    await device.save();
    
    return device;
  }

  /**
   * Desactiva (soft delete) un dispositivo
   */
  async deactivate(deviceId) {
    const device = await this.findByDeviceId(deviceId);
    
    device.isActive = false;
    device.status = 'offline';
    device.updatedAt = new Date();
    
    await device.save();
    
    return device;
  }

  /**
   * Reactiva un dispositivo desactivado
   */
  async activate(deviceId) {
    const device = await this.model.findOne({ deviceId });
    
    if (!device) {
      throw new NotFoundError(`Device ${deviceId} not found`);
    }
    
    device.isActive = true;
    device.updatedAt = new Date();
    
    await device.save();
    
    return device;
  }

  /**
   * Elimina permanentemente un dispositivo
   */
  async delete(deviceId) {
    const device = await this.findByDeviceId(deviceId);
    await device.deleteOne();
    return { success: true, message: 'Device deleted successfully' };
  }

  /**
   * Obtiene dispositivos offline (sin heartbeat reciente)
   */
  async findOfflineDevices(minutesThreshold = 5) {
    return await this.model.findOfflineDevices(minutesThreshold);
  }

  /**
   * Obtiene estadísticas de dispositivos
   */
  async getStatistics() {
    return await this.model.getStatistics();
  }

  /**
   * Busca dispositivos con paginación
   */
  async findWithPagination(filters = {}, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const query = { isActive: true, ...filters };
    
    const [devices, total] = await Promise.all([
      this.model.find(query)
        .populate('assignedCells')
        .populate('createdBy', 'name email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      this.model.countDocuments(query)
    ]);
    
    return {
      devices,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Busca dispositivos por texto (nombre, deviceId, zona)
   */
  async search(searchTerm) {
    const regex = new RegExp(searchTerm, 'i');
    
    return await this.model.find({
      isActive: true,
      $or: [
        { deviceId: regex },
        { name: regex },
        { 'location.zone': regex },
        { 'location.description': regex }
      ]
    }).populate('assignedCells');
  }

  /**
   * Obtiene el historial de salud de un dispositivo
   */
  async getHealthHistory(deviceId, days = 7) {
    const device = await this.findByDeviceId(deviceId);
    
    return {
      deviceId: device.deviceId,
      name: device.name,
      currentStatus: device.status,
      isAlive: device.isAlive,
      health: device.health,
      uptime: device.health.uptime,
      totalDetections: device.health.detectionCount,
      totalErrors: device.health.errorCount,
      lastHeartbeat: device.health.lastHeartbeat,
      lastDetection: device.health.lastDetection,
      lastError: device.health.lastError
    };
  }

  /**
   * Verifica si un deviceId ya existe
   */
  async exists(deviceId) {
    const count = await this.model.countDocuments({ deviceId });
    return count > 0;
  }

  /**
   * Obtiene dispositivos que necesitan mantenimiento
   */
  async findDevicesNeedingMaintenance() {
    return await this.model.find({
      isActive: true,
      $or: [
        { 'health.errorCount': { $gt: 10 } },
        { status: 'error' },
        { status: 'maintenance' }
      ]
    }).populate('assignedCells');
  }
}

module.exports = DeviceRepository;

