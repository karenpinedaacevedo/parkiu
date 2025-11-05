const logger = require('../../core/utils/logger');

/**
 * Controlador CQRS para gestión de Permisos
 * Delega toda la lógica a Command/Query Handlers
 */
class PermissionController {
  constructor(permissionQueryHandler, permissionCommandHandler) {
    this.queryHandler = permissionQueryHandler;
    this.commandHandler = permissionCommandHandler;
  }

  /**
   * GET /api/admin/permissions
   */
  async getAllPermissions(req, res) {
    try {
      const { category, module, isActive, search, page = 1, limit = 100 } = req.query;

      // Construir filtros
      const filters = {};
      if (category) filters.category = category;
      if (module) filters.module = module;
      if (isActive !== undefined) filters.isActive = isActive === 'true';
      if (search) {
        filters.$or = [
          { code: { $regex: search, $options: 'i' } },
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      const result = await this.queryHandler.getAllPermissions(
        filters,
        parseInt(page),
        parseInt(limit)
      );

      logger.info(`Permisos obtenidos: ${result.permissions.length} de ${result.total}`, { 
        filters, 
        userId: req.user?.uid 
      });

      res.status(200).json({
        success: true,
        data: result,
        message: 'Permisos obtenidos exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo permisos:', error);
      res.status(500).json({
        success: false,
        data: {
          permissions: [],
          total: 0,
          page: 1,
          limit: 100,
          totalPages: 0
        },
        message: 'Error al obtener permisos',
        error: error.message
      });
    }
  }

  /**
   * GET /api/admin/permissions/:id
   */
  async getPermissionById(req, res) {
    try {
      const permission = await this.queryHandler.getPermissionById(req.params.id);

      res.status(200).json({
        success: true,
        data: permission,
        message: 'Permiso obtenido exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo permiso:', error);
      
      if (error.message === 'Permiso no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener el permiso',
        error: error.message
      });
    }
  }

  /**
   * GET /api/admin/permissions/category/:category
   */
  async getPermissionsByCategory(req, res) {
    try {
      const permissions = await this.queryHandler.getPermissionsByCategory(
        req.params.category
      );

      res.status(200).json({
        success: true,
        data: permissions,
        message: `Permisos de la categoría ${req.params.category} obtenidos exitosamente`
      });
    } catch (error) {
      logger.error('Error obteniendo permisos por categoría:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener permisos por categoría',
        error: error.message
      });
    }
  }

  /**
   * GET /api/admin/permissions/categories/all
   */
  async getCategories(req, res) {
    try {
      const categories = await this.queryHandler.getCategories();

      res.status(200).json({
        success: true,
        data: categories,
        message: 'Categorías obtenidas exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo categorías:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener categorías',
        error: error.message
      });
    }
  }

  /**
   * GET /api/admin/permissions/system/status
   */
  async getSystemStatus(req, res) {
    try {
      const status = await this.queryHandler.getSystemStatus();

      res.status(200).json({
        success: true,
        data: status,
        message: 'Estado del sistema obtenido exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo estado del sistema:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener estado del sistema',
        error: error.message
      });
    }
  }

  /**
   * POST /api/admin/permissions/validate
   */
  async validatePermissions(req, res) {
    try {
      const { permissions } = req.body;

      if (!permissions || !Array.isArray(permissions)) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere un array de permisos'
        });
      }

      const result = await this.queryHandler.validatePermissions(permissions);

      res.status(200).json({
        success: true,
        data: result,
        message: 'Validación completada'
      });
    } catch (error) {
      logger.error('Error validando permisos:', error);
      res.status(500).json({
        success: false,
        message: 'Error al validar permisos',
        error: error.message
      });
    }
  }

  /**
   * POST /api/admin/permissions
   */
  async createPermission(req, res) {
    try {
      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      const permission = await this.commandHandler.createPermission(
        req.body,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(201).json({
        success: true,
        data: permission,
        message: 'Permiso creado exitosamente'
      });
    } catch (error) {
      logger.error('Error creando permiso:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Error al crear el permiso'
      });
    }
  }

  /**
   * PUT /api/admin/permissions/:id
   */
  async updatePermission(req, res) {
    try {
      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      const permission = await this.commandHandler.updatePermission(
        req.params.id,
        req.body,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(200).json({
        success: true,
        data: permission,
        message: 'Permiso actualizado exitosamente'
      });
    } catch (error) {
      logger.error('Error actualizando permiso:', error);
      
      if (error.message === 'Permiso no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Error al actualizar el permiso'
      });
    }
  }

  /**
   * DELETE /api/admin/permissions/:id
   */
  async deletePermission(req, res) {
    try {
      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      await this.commandHandler.deletePermission(
        req.params.id,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(200).json({
        success: true,
        message: 'Permiso eliminado exitosamente'
      });
    } catch (error) {
      logger.error('Error eliminando permiso:', error);
      
      if (error.message === 'Permiso no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Error al eliminar el permiso'
      });
    }
  }

  /**
   * PATCH /api/admin/permissions/:id/toggle
   */
  async togglePermission(req, res) {
    try {
      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      const permission = await this.commandHandler.togglePermission(
        req.params.id,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(200).json({
        success: true,
        data: permission,
        message: `Permiso ${permission.isActive ? 'activado' : 'desactivado'} exitosamente`
      });
    } catch (error) {
      logger.error('Error cambiando estado de permiso:', error);
      
      if (error.message === 'Permiso no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al cambiar estado del permiso',
        error: error.message
      });
    }
  }
}

module.exports = PermissionController;
