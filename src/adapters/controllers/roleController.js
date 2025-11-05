const logger = require('../../core/utils/logger');

/**
 * Controlador CQRS para gestión de Roles
 * Delega toda la lógica a Command/Query Handlers
 */
class RoleController {
  constructor(roleQueryHandler, roleCommandHandler) {
    this.queryHandler = roleQueryHandler;
    this.commandHandler = roleCommandHandler;
  }

  /**
   * GET /api/admin/roles
   */
  async getAllRoles(req, res) {
    try {
      const { isActive, level, includePermissions } = req.query;

      // Construir filtros
      const filters = {};
      if (isActive !== undefined) filters.isActive = isActive === 'true';
      if (level !== undefined) filters.level = parseInt(level);

      const roles = await this.queryHandler.getAllRoles(
        filters,
        includePermissions === 'true'
      );

      logger.info(`Roles obtenidos: ${roles.length}`, { 
        filters, 
        userId: req.user?.uid 
      });

      res.status(200).json({
        success: true,
        data: roles,
        message: 'Roles obtenidos exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo roles:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener roles',
        error: error.message
      });
    }
  }

  /**
   * GET /api/admin/roles/:id
   */
  async getRoleById(req, res) {
    try {
      const { includePermissions } = req.query;

      const role = await this.queryHandler.getRoleById(
        req.params.id,
        includePermissions === 'true'
      );

      res.status(200).json({
        success: true,
        data: role,
        message: 'Rol obtenido exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo rol:', error);
      
      if (error.message === 'Rol no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener el rol',
        error: error.message
      });
    }
  }

  /**
   * GET /api/admin/roles/stats/overview
   */
  async getRolesStats(req, res) {
    try {
      const stats = await this.queryHandler.getRolesStats();

      res.status(200).json({
        success: true,
        data: stats,
        message: 'Estadísticas obtenidas exitosamente'
      });
    } catch (error) {
      logger.error('Error obteniendo estadísticas de roles:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener estadísticas',
        error: error.message
      });
    }
  }

  /**
   * POST /api/admin/roles
   */
  async createRole(req, res) {
    try {
      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      const role = await this.commandHandler.createRole(
        req.body,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(201).json({
        success: true,
        data: role,
        message: 'Rol creado exitosamente'
      });
    } catch (error) {
      logger.error('Error creando rol:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Error al crear el rol'
      });
    }
  }

  /**
   * PUT /api/admin/roles/:id
   */
  async updateRole(req, res) {
    try {
      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      const role = await this.commandHandler.updateRole(
        req.params.id,
        req.body,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(200).json({
        success: true,
        data: role,
        message: 'Rol actualizado exitosamente'
      });
    } catch (error) {
      logger.error('Error actualizando rol:', error);
      
      if (error.message === 'Rol no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Error al actualizar el rol'
      });
    }
  }

  /**
   * PUT /api/admin/roles/:id/permissions
   */
  async updateRolePermissions(req, res) {
    try {
      const { permissions } = req.body;

      if (!permissions || !Array.isArray(permissions)) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere un array de permisos'
        });
      }

      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      const role = await this.commandHandler.updateRolePermissions(
        req.params.id,
        permissions,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(200).json({
        success: true,
        data: role,
        message: 'Permisos del rol actualizados exitosamente'
      });
    } catch (error) {
      logger.error('Error actualizando permisos del rol:', error);
      
      if (error.message === 'Rol no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Error al actualizar permisos del rol'
      });
    }
  }

  /**
   * DELETE /api/admin/roles/:id
   */
  async deleteRole(req, res) {
    try {
      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      await this.commandHandler.deleteRole(
        req.params.id,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(200).json({
        success: true,
        message: 'Rol eliminado exitosamente'
      });
    } catch (error) {
      logger.error('Error eliminando rol:', error);
      
      if (error.message === 'Rol no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Error al eliminar el rol'
      });
    }
  }

  /**
   * PATCH /api/admin/roles/:id/toggle
   */
  async toggleRole(req, res) {
    try {
      const userId = req.user?.uid || req.user?._id;
      const userEmail = req.user?.email;
      const requestIp = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      const role = await this.commandHandler.toggleRole(
        req.params.id,
        userId,
        userEmail,
        requestIp,
        userAgent
      );

      res.status(200).json({
        success: true,
        data: role,
        message: `Rol ${role.isActive ? 'activado' : 'desactivado'} exitosamente`
      });
    } catch (error) {
      logger.error('Error cambiando estado de rol:', error);
      
      if (error.message === 'Rol no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al cambiar estado del rol',
        error: error.message
      });
    }
  }
}

module.exports = RoleController;
