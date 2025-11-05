const logger = require('../../../../../utils/logger');

class RequestPasswordResetHandler {
  constructor(userRepository, passwordResetTokenRepository, emailService) {
    this.userRepository = userRepository;
    this.passwordResetTokenRepository = passwordResetTokenRepository;
    this.emailService = emailService;
  }

  async handle(command) {
    logger.info('🔐 [RequestPasswordResetHandler] Procesando solicitud de recuperación de contraseña');

    // Validar command
    const validationErrors = command.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Errores de validación: ${validationErrors.join(', ')}`);
    }

    const email = command.email.toLowerCase().trim();

    // Buscar usuario por email
    const user = await this.userRepository.findByEmail(email);

    // Por seguridad, siempre responder OK aunque el usuario no exista
    // Esto previene enumeration attacks
    if (!user) {
      logger.warn(`Intento de recuperación para email inexistente: ${email}`);
      return {
        success: true,
        message: 'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
        userNotFound: true
      };
    }

    // Verificar que el usuario esté activo
    if (!user.isActive) {
      logger.warn(`Intento de recuperación para usuario inactivo: ${email}`);
      return {
        success: true,
        message: 'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
        userInactive: true
      };
    }

    // Crear token de recuperación
    const resetToken = await this.passwordResetTokenRepository.createToken(
      user._id,
      user.email,
      command.requestIp
    );

    // Generar enlace de recuperación
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken.token}`;
    logger.info(`🔐 Link de recuperación generado: ${resetLink}`);

    // Intentar enviar email
    const emailResult = await this.emailService.sendPasswordResetEmail(user.email, resetToken.token);

    if (emailResult.success) {
      logger.info(`✅ Email de recuperación enviado a ${user.email}`);
    } else if (emailResult.simulated) {
      logger.warn(`📧 Email simulado (configuración faltante). Link: ${resetLink}`);
    } else {
      logger.error(`❌ Error enviando email: ${emailResult.error}`);
    }

    return {
      success: true,
      message: 'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
      emailSent: emailResult.success,
      emailSimulated: emailResult.simulated,
      resetLink: process.env.NODE_ENV === 'development' && !emailResult.success ? resetLink : undefined
    };
  }
}

module.exports = RequestPasswordResetHandler;

