const logger = require('../../../../../utils/logger');

class VerifyResetTokenHandler {
  constructor(passwordResetTokenRepository) {
    this.passwordResetTokenRepository = passwordResetTokenRepository;
  }

  async handle(query) {
    logger.info('🔍 [VerifyResetTokenHandler] Verificando token de recuperación');

    // Validar query
    const validationErrors = query.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    const resetToken = await this.passwordResetTokenRepository.findByToken(query.token);

    if (!resetToken) {
      throw new Error('Token inválido o expirado');
    }

    logger.info('✅ Token válido');
    return {
      email: resetToken.email,
      expiresAt: resetToken.expiresAt
    };
  }
}

module.exports = VerifyResetTokenHandler;

