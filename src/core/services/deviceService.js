const jwt = require('jsonwebtoken');
const DeviceRepository = require('../../infrastructure/repositories/deviceRepository');
const ParkingCellRepository = require('../../infrastructure/repositories/parkingCellRepository');
const auditService = require('./auditService');

class DeviceService {
  constructor(io = null) {
    this.deviceRepository = new DeviceRepository();
    this.parkingCellRepository = new ParkingCellRepository(null, io);
    this.auditService = auditService;
    this.io = io;
    this.jwtSecret = process.env.JWT_SECRET;
    
    if (!this.jwtSecret) {
      throw new Error('JWT_SECRET is required in environment variables');
    }
  }

  generateDeviceToken(deviceId, expiresIn = '365d') {
    return jwt.sign(
      {
        deviceId,
        type: 'device',
        permissions: ['read_config', 'write_detections', 'heartbeat']
      },
      this.jwtSecret,
      { expiresIn }
    );
  }

  verifyDeviceToken(token) {
    try {
      const decoded = jwt.verify(token, this.jwtSecret);
      
      if (decoded.type !== 'device') {
        throw new Error('Invalid device token type');
      }
      
      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired device token');
    }
  }

  async registerDevice(deviceData, createdBy = null) {

    if (!deviceData.deviceId || !deviceData.name) {
      throw new Error('deviceId and name are required');
    }

    const exists = await this.deviceRepository.exists(deviceData.deviceId);
    if (exists) {
      throw new Error(`Device ${deviceData.deviceId} already registered`);
    }

    const token = this.generateDeviceToken(deviceData.deviceId);
    const tokenExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 365 días

    const device = await this.deviceRepository.create({
      ...deviceData,
      credentials: {
        token,
        tokenExpiry
      },
      createdBy,
      status: 'offline',
      configuration: {
        sectors: deviceData.configuration?.sectors || {},
        referenceImage: deviceData.configuration?.referenceImage || '',
        refreshInterval: deviceData.configuration?.refreshInterval || 5000,
        detectionThreshold: deviceData.configuration?.detectionThreshold || 0.25,
        camera: {
          resolution: {
            width: 1920,
            height: 1080
          },
          fps: 30,
          devicePath: '/dev/video0'
        },
        ...deviceData.configuration
      },
      health: {
        lastHeartbeat: new Date(),
        detectionCount: 0,
        errorCount: 0,
        uptime: 0
      }
    });

    await this.auditService.log({
      userId: createdBy,
      action: 'CREATE',
      module: 'DEVICES',
      description: `Dispositivo '${device.name}' (${device.deviceId}) registrado`,
      resourceId: device.deviceId,
      newData: {
        deviceId: device.deviceId,
        name: device.name,
        type: device.type,
        location: device.location
      },
      success: true
    });

    if (this.io) {
      this.io.emit('device_created', {
        deviceId: device.deviceId,
        device: device.toObject(),
        timestamp: new Date().toISOString()
      });
      console.log(`📡 Emitido device_created: ${device.deviceId}`);
    }

    return {
      device,
      token,
      message: 'Device registered successfully. Save this token securely.'
    };
  }

  async getAllDevices(filters = {}) {
    return await this.deviceRepository.findAll(filters);
  }

  async getDeviceById(deviceId) {
    return await this.deviceRepository.findByDeviceId(deviceId);
  }

  async getDeviceByDeviceId(deviceId) {
    return await this.getDeviceById(deviceId);
  }

  async getDeviceConfiguration(deviceId) {
    const device = await this.deviceRepository.findByDeviceId(deviceId);

    const cellsDetails = device.assignedCells.map(cell => ({
      id: cell._id,
      idStatic: cell.idStatic,
      state: cell.state,
      section: cell.section,
      notes: cell.notes
    }));

    return {
      deviceId: device.deviceId,
      name: device.name,
      type: device.type,
      sectors: device.configuration.sectors,
      referenceImage: device.configuration.referenceImage,
      refreshInterval: device.configuration.refreshInterval,
      detectionThreshold: device.configuration.detectionThreshold,
      cameraConfig: device.configuration.camera,
      assignedCells: cellsDetails,
      customSettings: device.configuration.customSettings,
      lastUpdated: device.updatedAt
    };
  }

  async updateDeviceConfiguration(deviceId, configData, updatedBy = null) {
    let oldDevice;
    try {
      oldDevice = await this.deviceRepository.findById(deviceId);
    } catch (err) {
      oldDevice = await this.deviceRepository.findByDeviceId(deviceId);
    }
    const oldConfig = oldDevice.configuration;

    const device = await this.deviceRepository.updateConfiguration(deviceId, configData);

    if (updatedBy) {
      device.updatedBy = updatedBy;
      await device.save();
    }

    await this.auditService.log({
      userId: updatedBy,
      action: 'UPDATE',
      module: 'DEVICES',
      description: `Configuración actualizada para dispositivo '${device.name}' (${deviceId})`,
      resourceId: deviceId,
      oldData: { configuration: oldConfig },
      newData: { configuration: configData },
      success: true,
      metadata: {
        changedFields: Object.keys(configData)
      }
    });

    if (this.io && device.status === 'online') {
      this.io.to(`device:${deviceId}`).emit('config_updated', {
        message: 'Configuration updated',
        timestamp: new Date(),
        config: configData
      });
    }

    if (this.io) {
      this.io.emit('device_update', {
        deviceId: device.deviceId,
        device: device.toObject(),
        timestamp: new Date().toISOString()
      });
      console.log(`📡 Emitido device_update al frontend: ${device.deviceId}`);
    }

    return device;
  }

  async assignCellsToDevice(deviceId, cellIds, updatedBy = null) {
    const oldDevice = await this.deviceRepository.findByDeviceId(deviceId);
    const oldCellIds = oldDevice?.assignedCells?.map(c => c.toString()) || [];

    const cells = await Promise.all(
      cellIds.map(id => this.parkingCellRepository.getById(id))
    );

    const allDevices = await this.deviceRepository.getAll();
    const cellsAlreadyAssigned = [];
    
    for (const cell of cellIds) {
      const cellStr = cell.toString();
      
      const otherDeviceWithCell = allDevices.find(dev => 
        dev.deviceId !== deviceId &&
        dev.assignedCells && 
        dev.assignedCells.some(c => c.toString() === cellStr)
      );
      
      if (otherDeviceWithCell) {
        cellsAlreadyAssigned.push({
          cellId: cellStr,
          assignedTo: otherDeviceWithCell.name,
          deviceId: otherDeviceWithCell.deviceId
        });
      }
    }
    
    if (cellsAlreadyAssigned.length > 0) {
      const cellsList = cellsAlreadyAssigned.map(c => 
        `Celda ${c.cellId} (asignada a ${c.assignedTo})`
      ).join(', ');
      
      throw new Error(
        `No se pueden asignar las siguientes celdas porque ya están asignadas a otros dispositivos: ${cellsList}`
      );
    }

    const device = await this.deviceRepository.assignCells(deviceId, cellIds);

    await this.auditService.log({
      userId: updatedBy,
      action: 'UPDATE',
      module: 'DEVICES',
      description: `Celdas asignadas a dispositivo '${device.name}' (${cells.length} celdas)`,
      resourceId: deviceId,
      oldData: { assignedCells: oldCellIds },
      newData: { assignedCells: cellIds },
      success: true,
      metadata: {
        addedCells: cellIds.filter(id => !oldCellIds.includes(id)).length,
        removedCells: oldCellIds.filter(id => !cellIds.includes(id)).length,
        totalCells: cellIds.length
      }
    });

    return {
      device,
      assignedCells: cells.length,
      message: `Successfully assigned ${cells.length} cells to device ${deviceId}`
    };
  }

  async processDetectionResults(deviceId, results) {
    const device = await this.deviceRepository.findByDeviceId(deviceId);

    if (!results || typeof results !== 'object') {
      throw new Error('Invalid detection results format');
    }

    await this.deviceRepository.recordDetection(deviceId);

    // Procesar resultados directamente por cellId
    const updates = [];
    const errors = [];

    for (const [cellIdStatic, detection] of Object.entries(results)) {
      try {
        // Validar formato de detección
        if (!detection || typeof detection.occupied !== 'boolean') {
          errors.push({
            cellId: cellIdStatic,
            error: 'Invalid detection format. Expected: { occupied: boolean, confidence: number }'
          });
          continue;
        }

        // Encontrar la celda por idStatic
        const cell = device.assignedCells.find(c => c.idStatic === cellIdStatic);

        if (!cell) {
          errors.push({
            cellId: cellIdStatic,
            error: `Cell ${cellIdStatic} not assigned to device ${deviceId}`
          });
          continue;
        }

        // Determinar nuevo estado
        const newState = detection.occupied ? 'ocupado' : 'disponible';
        const confidence = detection.confidence !== undefined ? detection.confidence : 1.0;

        // ⭐ NUEVO: Verificar baja confianza en la detección
        if (confidence < 1.0) {
          try {
            const autoAlertService = require('./autoAlertService');
            await autoAlertService.handleLowConfidence(
              deviceId,
              device.name || deviceId,
              cellIdStatic,
              confidence
            );
          } catch (error) {
            console.error('Error creando alerta de baja confianza:', error);
          }
        }

        // Solo actualizar si el estado cambió
        if (cell.state !== newState) {
          const note = confidence < 1.0 
            ? `Device ${deviceId} - Confidence: ${(confidence * 100).toFixed(0)}%`
            : `Device ${deviceId}`;
          
          await this.parkingCellRepository.updateState(
            cell._id,
            newState,
            note
          );

          updates.push({
            cellId: cellIdStatic,
            oldState: cell.state,
            newState,
            confidence
          });
        }
      } catch (error) {
        errors.push({
          cellId: cellIdStatic,
          error: error.message
        });
      }
    }

    return {
      deviceId,
      timestamp: new Date(),
      processed: Object.keys(results).length,
      updated: updates.length,
      errors: errors.length,
      updates,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  /**
   * Registra un heartbeat del dispositivo
   */
  async recordHeartbeat(deviceId, healthData = {}) {
    const device = await this.deviceRepository.updateHeartbeat(deviceId);

    // Actualizar datos adicionales de salud si se proporcionan
    if (healthData.uptime) {
      device.health.uptime = healthData.uptime;
    }

    if (healthData.version) {
      device.software.version = healthData.version;
    }

    if (healthData.ipAddress) {
      device.metadata.ipAddress = healthData.ipAddress;
    }

    await device.save();

    return {
      deviceId,
      status: device.status,
      message: 'Heartbeat recorded',
      serverTime: new Date()
    };
  }

  /**
   * Reporta un error del dispositivo
   */
  async reportDeviceError(deviceId, errorMessage, errorCode = 'UNKNOWN') {
    const device = await this.deviceRepository.reportError(
      deviceId,
      errorMessage,
      errorCode
    );

    // Notificar a los administradores vía WebSocket (mantener para compatibilidad)
    if (this.io) {
      this.io.to('admin').emit('device_error', {
        deviceId,
        deviceName: device.name,
        error: errorMessage,
        errorCode,
        timestamp: new Date()
      });
    }

    // ⭐ NUEVO: Crear alerta automática a través de autoAlertService
    try {
      const autoAlertService = require('./autoAlertService');
      await autoAlertService.handleDetectionError(
        deviceId,
        device.name || deviceId,
        errorMessage
      );
    } catch (error) {
      console.error('Error creando alerta de error de detección:', error);
    }

    return device;
  }

  /**
   * Actualiza el estado de un dispositivo
   */
  async updateDeviceStatus(deviceId, status) {
    const validStatuses = ['online', 'offline', 'error', 'maintenance'];

    if (!validStatuses.includes(status)) {
      throw new Error(
        `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      );
    }

    const device = await this.deviceRepository.updateStatus(deviceId, status);
    
    // Emitir evento de actualización de estado en tiempo real
    if (this.io) {
      this.io.emit('device_status_update', {
        deviceId,
        status,
        health: device.health,
        timestamp: new Date().toISOString()
      });
      console.log(`📡 Emitido device_status_update: ${deviceId} -> ${status}`);
    }
    
    return device;
  }

  /**
   * Obtiene cobertura de celdas (cuántas están asignadas a dispositivos)
   */
  async getCellsCoverage() {
    // Obtener todas las celdas
    const allCells = await this.parkingCellRepository.getAll();
    const totalCells = allCells.length;
    
    // Obtener todos los dispositivos
    const allDevices = await this.deviceRepository.getAll();
    
    // Contar celdas asignadas (únicas)
    const assignedCellIds = new Set();
    const cellAssignments = {}; // cellId -> deviceName
    
    for (const device of allDevices) {
      if (device.assignedCells && device.assignedCells.length > 0) {
        for (const cell of device.assignedCells) {
          // Manejar tanto ObjectId como objetos populados
          const cellIdStr = typeof cell === 'object' && cell._id 
            ? cell._id.toString() 
            : cell.toString();
          
          assignedCellIds.add(cellIdStr);
          cellAssignments[cellIdStr] = device.name;
        }
      }
    }
    
    const assignedCells = assignedCellIds.size;
    const unassignedCells = totalCells - assignedCells;
    const coveragePercentage = totalCells > 0 ? (assignedCells / totalCells) * 100 : 0;
    
    return {
      totalCells,
      assignedCells,
      unassignedCells,
      coveragePercentage: Math.round(coveragePercentage * 10) / 10, // 1 decimal
      cellAssignments // Mapa de qué dispositivo tiene cada celda
    };
  }

  /**
   * Obtiene la cobertura de detección por dispositivo
   * (verifica que cada dispositivo tenga zonas dibujadas para todas sus celdas asignadas)
   */
  async getDeviceDetectionCoverage(deviceId) {
    const device = await this.deviceRepository.findByDeviceId(deviceId);
    
    const assignedCellsCount = device.assignedCells ? device.assignedCells.length : 0;
    const detectionZones = device.configuration?.detectionZones || [];
    const configuredZonesCount = detectionZones.length;
    
    // Obtener cellIds de las zonas configuradas
    const configuredCellIds = new Set(detectionZones.map(zone => zone.cellId));
    
    // Obtener cellIds de las celdas asignadas (pueden ser ObjectIds o strings)
    const assignedCellIds = (device.assignedCells || []).map(cell => 
      typeof cell === 'object' && cell._id ? cell._id.toString() : cell.toString()
    );
    
    // Identificar celdas sin zona de detección
    const cellsWithoutZone = assignedCellIds.filter(
      cellId => !configuredCellIds.has(cellId)
    );
    
    const coveragePercentage = assignedCellsCount > 0 
      ? (configuredZonesCount / assignedCellsCount) * 100 
      : 0;
    
    return {
      deviceId: device.deviceId,
      deviceName: device.name,
      assignedCells: assignedCellsCount,
      configuredZones: configuredZonesCount,
      missingZones: assignedCellsCount - configuredZonesCount,
      cellsWithoutZone, // Array de cellIds sin zona
      coveragePercentage: Math.round(coveragePercentage * 10) / 10,
      isFullyCovered: configuredZonesCount >= assignedCellsCount
    };
  }

  /**
   * Obtiene estadísticas de todos los dispositivos
   */
  async getDevicesStatistics() {
    const stats = await this.deviceRepository.getStatistics();
    const offlineDevices = await this.deviceRepository.findOfflineDevices();
    const maintenanceDevices = await this.deviceRepository.findDevicesNeedingMaintenance();

    return {
      ...stats,
      offlineDevices: offlineDevices.length,
      needMaintenance: maintenanceDevices.length,
      lastUpdated: new Date()
    };
  }

  /**
   * Obtiene el historial de salud de un dispositivo
   */
  async getDeviceHealth(deviceId) {
    return await this.deviceRepository.getHealthHistory(deviceId);
  }

  /**
   * Desactiva un dispositivo
   */
  async deactivateDevice(deviceId, updatedBy = null) {
    const device = await this.deviceRepository.deactivate(deviceId);

    if (updatedBy) {
      device.updatedBy = updatedBy;
      await device.save();
    }

    // Registrar en auditoría
    await this.auditService.log({
      userId: updatedBy,
      action: 'DEACTIVATE',
      module: 'DEVICES',
      description: `Dispositivo '${device.name}' (${deviceId}) desactivado`,
      resourceId: deviceId,
      oldData: { isActive: true },
      newData: { isActive: false },
      success: true
    });

    // Notificar al dispositivo
    if (this.io) {
      this.io.to(`device:${deviceId}`).emit('device_deactivated', {
        message: 'Device has been deactivated',
        timestamp: new Date()
      });
    }

    return device;
  }

  /**
   * Reactiva un dispositivo
   */
  async activateDevice(deviceId, updatedBy = null) {
    const device = await this.deviceRepository.activate(deviceId);

    if (updatedBy) {
      device.updatedBy = updatedBy;
      await device.save();
    }

    // Registrar en auditoría
    await this.auditService.log({
      userId: updatedBy,
      action: 'ACTIVATE',
      module: 'DEVICES',
      description: `Dispositivo '${device.name}' (${deviceId}) activado`,
      resourceId: deviceId,
      oldData: { isActive: false },
      newData: { isActive: true },
      success: true
    });

    return device;
  }

  /**
   * Regenera el token de un dispositivo
   */
  async regenerateToken(deviceId, updatedBy = null) {
    const device = await this.deviceRepository.findByDeviceId(deviceId);
    const token = this.generateDeviceToken(deviceId);
    const tokenExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    await this.deviceRepository.updateCredentials(deviceId, {
      token,
      tokenExpiry
    });

    // Registrar en auditoría
    await this.auditService.log({
      userId: updatedBy,
      action: 'RESET',
      module: 'DEVICES',
      description: `Token regenerado para dispositivo '${device.name}' (${deviceId})`,
      resourceId: deviceId,
      success: true,
      metadata: {
        tokenExpiresAt: tokenExpiry
      }
    });

    return {
      deviceId,
      token,
      expiresAt: tokenExpiry,
      message: 'Token regenerated successfully. Update device configuration.'
    };
  }

  /**
   * Elimina un dispositivo permanentemente
   */
  async deleteDevice(deviceId, deletedBy = null) {
    const device = await this.deviceRepository.findByDeviceId(deviceId);

    // Desasignar celdas automáticamente si tiene alguna asignada
    if (device.assignedCells && device.assignedCells.length > 0) {
      await this.deviceRepository.assignCells(deviceId, []);
    }

    // Guardar datos para auditoría antes de eliminar
    const deviceData = {
      deviceId: device.deviceId,
      name: device.name,
      type: device.type,
      location: device.location,
      assignedCells: device.assignedCells
    };

    const result = await this.deviceRepository.delete(deviceId);

    // Registrar en auditoría
    await this.auditService.log({
      userId: deletedBy,
      action: 'DELETE',
      module: 'DEVICES',
      description: `Dispositivo '${device.name}' (${deviceId}) eliminado permanentemente`,
      resourceId: deviceId,
      oldData: deviceData,
      success: true
    });

    // Emitir evento de eliminación al frontend en tiempo real
    if (this.io) {
      this.io.emit('device_deleted', {
        deviceId: device.deviceId,
        timestamp: new Date().toISOString()
      });
      console.log(`📡 Emitido device_deleted: ${device.deviceId}`);
    }

    return result;
  }

  /**
   * Busca dispositivos
   */
  async searchDevices(searchTerm) {
    return await this.deviceRepository.search(searchTerm);
  }

  /**
   * Obtiene dispositivos con paginación
   */
  async getDevicesWithPagination(filters, page, limit) {
    return await this.deviceRepository.findWithPagination(filters, page, limit);
  }

  /**
   * Monitorea dispositivos offline y actualiza su estado
   */
  async monitorOfflineDevices() {
    const offlineDevices = await this.deviceRepository.findOfflineDevices(5);

    for (const device of offlineDevices) {
      if (device.status !== 'offline' && device.status !== 'maintenance') {
        await this.deviceRepository.updateStatus(device.deviceId, 'offline');

        // Notificar a administradores vía WebSocket (mantener para compatibilidad)
        if (this.io) {
          this.io.to('admin').emit('device_offline', {
            deviceId: device.deviceId,
            deviceName: device.name,
            lastSeen: device.health.lastHeartbeat,
            timestamp: new Date()
          });
        }

        // ⭐ NUEVO: Crear alerta automática a través de autoAlertService
        try {
          const autoAlertService = require('./autoAlertService');
          await autoAlertService.handleDeviceOffline(
            device.deviceId,
            device.name || device.deviceId,
            device.health.lastHeartbeat
          );
        } catch (error) {
          console.error('Error creando alerta de dispositivo offline:', error);
        }
      }
    }

    return {
      checked: offlineDevices.length,
      timestamp: new Date()
    };
  }
}

module.exports = DeviceService;

