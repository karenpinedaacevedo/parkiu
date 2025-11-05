const logger = require('../../core/utils/logger');

// Cache en memoria para vehículos en tránsito (datos efímeros)
const transitCache = {
  vehiclesInTransit: 0,
  entering: 0,
  exiting: 0,
  lastUpdated: null,
  deviceId: null,
  metadata: {
    totalVehicles: 0,
    vehiclesInCells: 0,
    cameraLocation: null
  }
};

/**
 * Controlador CQRS para endpoints de dispositivos IoT
 * Delega toda la lógica a Command/Query Handlers
 */
class DeviceController {
  constructor(deviceCommandHandler, deviceQueryHandler, io = null) {
    this.commandHandler = deviceCommandHandler;
    this.queryHandler = deviceQueryHandler;
    this.io = io;
  }

  // ==================== DEVICE MANAGEMENT ====================

  /**
   * POST /api/devices/register
   */
  async registerDevice(req, res, next) {
    try {
      const result = await this.commandHandler.registerDevice(
        req.body,
        req.user?._id
      );

      res.status(201).json({
        success: true,
        message: result.message,
        data: {
          device: result.device,
          token: result.token
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/devices
   */
  async getAllDevices(req, res, next) {
    try {
      const { type, status, zone, page, limit } = req.query;

      // Si se solicita paginación
      if (page && limit) {
        const filters = {};
        if (type) filters.type = type;
        if (status) filters.status = status;
        if (zone) filters['location.zone'] = zone;

        const result = await this.queryHandler.getDevicesWithPagination(
          filters,
          parseInt(page),
          parseInt(limit)
        );

        return res.status(200).json({
          success: true,
          data: result.devices,
          pagination: result.pagination
        });
      }

      // Sin paginación
      const filters = {};
      if (type) filters.type = type;
      if (status) filters.status = status;
      if (zone) filters['location.zone'] = zone;

      const devices = await this.queryHandler.getAllDevices(filters);

      res.status(200).json({
        success: true,
        count: devices.length,
        data: devices
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/devices/search
   */
  async searchDevices(req, res, next) {
    try {
      const { q: searchTerm, type, status } = req.query;

      if (!searchTerm) {
        return res.status(400).json({
          success: false,
          message: 'Parámetro de búsqueda "q" requerido'
        });
      }

      const filters = {};
      if (type) filters.type = type;
      if (status) filters.status = status;

      const devices = await this.queryHandler.searchDevices(searchTerm, filters);

      res.status(200).json({
        success: true,
        count: devices.length,
        data: devices
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/devices/:id
   */
  async getDeviceById(req, res, next) {
    try {
      const device = await this.queryHandler.getDeviceById(req.params.id);

      if (!device) {
        return res.status(404).json({
          success: false,
          message: 'Dispositivo no encontrado'
        });
      }

      res.status(200).json({
        success: true,
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/devices/:id
   */
  async updateDevice(req, res, next) {
    try {
      const device = await this.commandHandler.updateDevice(
        req.params.id,
        req.body,
        req.user?._id
      );

      if (!device) {
        return res.status(404).json({
          success: false,
          message: 'Dispositivo no encontrado'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Dispositivo actualizado exitosamente',
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/devices/:id
   */
  async deleteDevice(req, res, next) {
    try {
      await this.commandHandler.deleteDevice(req.params.id, req.user?._id);

      res.status(200).json({
        success: true,
        message: 'Dispositivo eliminado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/devices/:id/activate
   */
  async activateDevice(req, res, next) {
    try {
      const device = await this.commandHandler.activateDevice(
        req.params.id,
        req.user?._id
      );

      res.status(200).json({
        success: true,
        message: 'Dispositivo activado exitosamente',
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/devices/:id/deactivate
   */
  async deactivateDevice(req, res, next) {
    try {
      const device = await this.commandHandler.deactivateDevice(
        req.params.id,
        req.user?._id
      );

      res.status(200).json({
        success: true,
        message: 'Dispositivo desactivado exitosamente',
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== STATISTICS & COVERAGE ====================

  /**
   * GET /api/devices/stats/overview
   */
  async getStatistics(req, res, next) {
    try {
      const stats = await this.queryHandler.getStatistics();

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/devices/coverage/cells
   */
  async getCellsCoverage(req, res, next) {
    try {
      const coverage = await this.queryHandler.getCellsCoverage();

      res.status(200).json({
        success: true,
        data: coverage
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/devices/:id/coverage
   */
  async getDeviceDetectionCoverage(req, res, next) {
    try {
      const coverage = await this.queryHandler.getDeviceDetectionCoverage(
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: coverage
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== DEVICE CONFIGURATION ====================

  /**
   * GET /api/devices/:id/configuration
   */
  async getDeviceConfiguration(req, res, next) {
    try {
      const configuration = await this.queryHandler.getDeviceConfiguration(
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: configuration
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/devices/:id/configuration
   */
  async updateDeviceConfiguration(req, res, next) {
    try {
      const device = await this.commandHandler.updateConfiguration(
        req.params.id,
        req.body,
        req.user?._id
      );

      res.status(200).json({
        success: true,
        message: 'Configuración actualizada exitosamente',
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/devices/:id/configuration (alias)
   */
  async updateConfiguration(req, res, next) {
    return this.updateDeviceConfiguration(req, res, next);
  }

  /**
   * GET /api/device/me/configuration (autenticado como dispositivo)
   */
  async getMyConfiguration(req, res, next) {
    try {
      const deviceId = req.device?.deviceId;

      if (!deviceId) {
        return res.status(401).json({
          success: false,
          message: 'No autenticado como dispositivo'
        });
      }

      const configuration = await this.queryHandler.getMyConfiguration(deviceId);

      res.status(200).json({
        success: true,
        data: configuration
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== DEVICE STATUS & HEALTH ====================

  /**
   * GET /api/devices/:id/health
   */
  async getDeviceHealth(req, res, next) {
    try {
      const health = await this.queryHandler.getDeviceHealth(req.params.id);

      res.status(200).json({
        success: true,
        data: health
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/devices/:id/status
   */
  async updateDeviceStatus(req, res, next) {
    try {
      const { status, reason } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Estado requerido'
        });
      }

      const device = await this.commandHandler.updateStatus(
        req.params.id,
        { status, reason },
        req.user?._id
      );

      res.status(200).json({
        success: true,
        message: 'Estado actualizado exitosamente',
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/heartbeat
   */
  async recordHeartbeat(req, res, next) {
    try {
      await this.commandHandler.recordHeartbeat(req.params.id, req.body);

      res.status(200).json({
        success: true,
        message: 'Heartbeat registrado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/device/heartbeat (autenticado como dispositivo)
   */
  async myHeartbeat(req, res, next) {
    try {
      const deviceId = req.device?.deviceId;

      if (!deviceId) {
        return res.status(401).json({
          success: false,
          message: 'No autenticado como dispositivo'
        });
      }

      await this.commandHandler.recordHeartbeat(deviceId, req.body);

      res.status(200).json({
        success: true,
        message: 'Heartbeat registrado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/device/me (autenticado como dispositivo)
   */
  async getMyInfo(req, res, next) {
    try {
      const deviceId = req.device?.deviceId;

      if (!deviceId) {
        return res.status(401).json({
          success: false,
          message: 'No autenticado como dispositivo'
        });
      }

      const device = await this.queryHandler.getMyInfo(deviceId);

      res.status(200).json({
        success: true,
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== DETECTION & TRANSIT ====================

  /**
   * POST /api/devices/:id/detections
   */
  async processDetectionResults(req, res, next) {
    try {
      const result = await this.commandHandler.processDetectionResults(
        req.params.id,
        req.body
      );

      // Actualizar cache de tránsito si hay datos
      if (req.body.metadata?.transit) {
        Object.assign(transitCache, {
          ...req.body.metadata.transit,
          lastUpdated: new Date(),
          deviceId: req.params.id
        });
      }

      // Emitir evento WebSocket
      if (this.io && result.updatedCells) {
        this.io.emit('detectionProcessed', {
          deviceId: req.params.id,
          timestamp: new Date(),
          updatedCells: result.updatedCells
        });
      }

      res.status(200).json({
        success: true,
        message: 'Detecciones procesadas exitosamente',
        data: result
      });
    } catch (error) {
      logger.error('Error procesando detecciones:', error);
      next(error);
    }
  }

  /**
   * POST /api/device/detections (autenticado como dispositivo)
   */
  async myDetectionResults(req, res, next) {
    try {
      const deviceId = req.device?.deviceId;

      if (!deviceId) {
        return res.status(401).json({
          success: false,
          message: 'No autenticado como dispositivo'
        });
      }

      const result = await this.commandHandler.processDetectionResults(
        deviceId,
        req.body
      );

      // Actualizar cache de tránsito
      if (req.body.metadata?.transit) {
        Object.assign(transitCache, {
          ...req.body.metadata.transit,
          lastUpdated: new Date(),
          deviceId
        });
      }

      // Emitir evento WebSocket
      if (this.io && result.updatedCells) {
        this.io.emit('detectionProcessed', {
          deviceId,
          timestamp: new Date(),
          updatedCells: result.updatedCells
        });
      }

      res.status(200).json({
        success: true,
        message: 'Detecciones procesadas exitosamente',
        data: result
      });
    } catch (error) {
      logger.error('Error procesando detecciones:', error);
      next(error);
    }
  }

  /**
   * GET /api/devices/transit/status
   */
  async getTransitStatus(req, res, next) {
    try {
      // Verificar si hay datos recientes (últimos 5 minutos)
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      const hasRecentData = transitCache.lastUpdated && 
                           new Date(transitCache.lastUpdated) > fiveMinutesAgo;

      res.status(200).json({
        success: true,
        data: hasRecentData ? transitCache : {
          vehiclesInTransit: 0,
          entering: 0,
          exiting: 0,
          lastUpdated: null,
          deviceId: null,
          metadata: {
            totalVehicles: 0,
            vehiclesInCells: 0,
            cameraLocation: null
          },
          message: 'Sin datos recientes de tránsito'
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== DEVICE OPERATIONS ====================

  /**
   * POST /api/devices/:id/assign-cells
   */
  async assignCells(req, res, next) {
    try {
      const { cellIds } = req.body;

      if (!cellIds || !Array.isArray(cellIds)) {
        return res.status(400).json({
          success: false,
          message: 'cellIds debe ser un array'
        });
      }

      const device = await this.commandHandler.assignCells(
        req.params.id,
        cellIds,
        req.user?._id
      );

      res.status(200).json({
        success: true,
        message: 'Celdas asignadas exitosamente',
        data: device
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/error
   */
  async reportError(req, res, next) {
    try {
      await this.commandHandler.reportError(req.params.id, req.body);

      res.status(200).json({
        success: true,
        message: 'Error reportado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/devices/:id/regenerate-token
   */
  async regenerateToken(req, res, next) {
    try {
      const result = await this.commandHandler.regenerateToken(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Token regenerado exitosamente',
        data: {
          token: result.token,
          expiresAt: result.expiresAt
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/devices/:id/test-camera
   */
  async testCameraConnection(req, res, next) {
    try {
      const result = await this.queryHandler.testCameraConnection(req.params.id);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DeviceController;
