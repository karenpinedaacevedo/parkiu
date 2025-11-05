const RequestPasswordResetCommand = require('../../core/services/features/passwordReset/commands/requestPasswordReset/requestPasswordResetCommand');
const ResetPasswordCommand = require('../../core/services/features/passwordReset/commands/resetPassword/resetPasswordCommand');
const VerifyResetTokenQuery = require('../../core/services/features/passwordReset/queries/verifyResetToken/verifyResetTokenQuery');
const logger = require('../../core/utils/logger');

/**
 * Controlador CQRS para gestión de recuperación de contraseña
 */
class PasswordResetController {
  constructor(
    requestPasswordResetHandler,
    verifyResetTokenHandler,
    resetPasswordHandler
  ) {
    this.requestPasswordResetHandler = requestPasswordResetHandler;
    this.verifyResetTokenHandler = verifyResetTokenHandler;
    this.resetPasswordHandler = resetPasswordHandler;
  }

  /**
   * Solicitar recuperación de contraseña
   * POST /api/auth/forgot-password
   */
  async requestPasswordReset(req, res) {
    try {
      const command = new RequestPasswordResetCommand({
        email: req.body.email,
        requestIp: req.ip || req.connection.remoteAddress
      });

      const result = await this.requestPasswordResetHandler.handle(command);

      res.json({
        success: true,
        message: result.message,
        ...(result.resetLink && { resetLink: result.resetLink })
      });
    } catch (error) {
      logger.error('Error solicitando recuperación de contraseña:', error);
      res.status(500).json({
        success: false,
        message: 'Error al procesar la solicitud'
      });
    }
  }

  /**
   * Verificar si un token es válido
   * GET /api/auth/verify-reset-token/:token
   */
  async verifyResetToken(req, res) {
    try {
      const query = new VerifyResetTokenQuery({
        token: req.params.token
      });

      const result = await this.verifyResetTokenHandler.handle(query);

      res.json({
        success: true,
        message: 'Token válido',
        data: result
      });
    } catch (error) {
      logger.error('Error verificando token:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Token inválido o expirado'
      });
    }
  }

  /**
   * Restablecer contraseña con token
   * POST /api/auth/reset-password
   */
  async resetPassword(req, res) {
    try {
      const command = new ResetPasswordCommand({
        token: req.body.token,
        newPassword: req.body.newPassword,
        requestIp: req.ip || req.connection.remoteAddress
      });

      const result = await this.resetPasswordHandler.handle(command);

      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      logger.error('Error restableciendo contraseña:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Error al restablecer la contraseña'
      });
    }
  }
}

module.exports = PasswordResetController;
