const logger = require('../../../../../utils/logger');
const bcrypt = require('bcryptjs');

class ResetPasswordHandler {
  constructor(userRepository, passwordResetTokenRepository) {
    this.userRepository = userRepository;
    this.passwordResetTokenRepository = passwordResetTokenRepository;
  }

  async handle(command) {
    logger.info('🔑 [ResetPasswordHandler] Procesando restablecimiento de contraseña');

    // Validar command
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    // Buscar token
    const resetToken = await this.passwordResetTokenRepository.findByToken(command.token);

    if (!resetToken) {
      throw new Error('Token inválido o expirado');
    }

    // Obtener usuario
    const user = await this.userRepository.findById(resetToken.userId);

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    // Validar que la nueva contraseña sea diferente a la actual
    const isSamePassword = await bcrypt.compare(command.newPassword, user.password);
    if (isSamePassword) {
      throw new Error('La nueva contraseña debe ser diferente a la actual');
    }

    // Hashear nueva contraseña
    const hashedPassword = await bcrypt.hash(command.newPassword, 10);

    // Actualizar contraseña del usuario
    await this.userRepository.updatePassword(user._id, hashedPassword);

    // Marcar token como usado
    await this.passwordResetTokenRepository.markAsUsed(resetToken._id, command.requestIp);

    logger.info(`✅ Contraseña restablecida exitosamente para usuario ${user.email}`);

    return {
      success: true,
      message: 'Contraseña restablecida exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.',
      userId: user._id,
      email: user.email
    };
  }
}

module.exports = ResetPasswordHandler;

