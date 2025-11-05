const GetActiveColorConfigQuery = require('../../core/services/features/colorConfig/queries/getActiveColorConfig/getActiveColorConfigQuery');
const UpdateColorConfigCommand = require('../../core/services/features/colorConfig/commands/updateColorConfig/updateColorConfigCommand');
const ResetColorConfigCommand = require('../../core/services/features/colorConfig/commands/resetColorConfig/resetColorConfigCommand');
const logger = require('../../core/utils/logger');

/**
 * Controlador CQRS para gestionar la configuración de colores del sistema
 */
class ColorConfigController {
  constructor(
    getActiveColorConfigHandler,
    updateColorConfigHandler,
    resetColorConfigHandler
  ) {
    this.getActiveColorConfigHandler = getActiveColorConfigHandler;
    this.updateColorConfigHandler = updateColorConfigHandler;
    this.resetColorConfigHandler = resetColorConfigHandler;
  }

  /**
   * Obtiene la configuración de colores activa
   * GET /api/colors
   */
  async getActiveColorConfig(req, res) {
    try {
      const query = new GetActiveColorConfigQuery();
      const config = await this.getActiveColorConfigHandler.handle(query);

      return res.status(200).json({
        success: true,
        data: config
      });
    } catch (error) {
      logger.error('Error obteniendo configuración de colores:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener la configuración de colores',
        error: error.message
      });
    }
  }

  /**
   * Actualiza la configuración de colores activa
   * PUT /api/colors
   */
  async updateColorConfig(req, res) {
    try {
      const command = new UpdateColorConfigCommand({
        colors: req.body.colors,
        userId: req.user?.id
      });

      const config = await this.updateColorConfigHandler.handle(command);

      return res.status(200).json({
        success: true,
        message: 'Configuración de colores actualizada exitosamente',
        data: config
      });
    } catch (error) {
      logger.error('Error actualizando configuración de colores:', error);
      return res.status(400).json({
        success: false,
        message: 'Error al actualizar la configuración de colores',
        error: error.message
      });
    }
  }

  /**
   * Restablece la configuración de colores a los valores por defecto
   * POST /api/colors/reset
   */
  async resetColorConfig(req, res) {
    try {
      const command = new ResetColorConfigCommand({
        userId: req.user?.id
      });

      const config = await this.resetColorConfigHandler.handle(command);

      return res.status(200).json({
        success: true,
        message: 'Configuración de colores restablecida a valores por defecto',
        data: config
      });
    } catch (error) {
      logger.error('Error restableciendo configuración de colores:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al restablecer la configuración de colores',
        error: error.message
      });
    }
  }
}

module.exports = ColorConfigController;
