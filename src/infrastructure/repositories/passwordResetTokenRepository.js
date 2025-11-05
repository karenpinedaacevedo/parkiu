const PasswordResetToken = require('../../core/domain/models/PasswordResetToken');
const logger = require('../../core/utils/logger');

/**
 * Repositorio para tokens de recuperación de contraseña
 */
class PasswordResetTokenRepository {
  /**
   * Crear un nuevo token de recuperación
   */
  async createToken(userId, email, requestIp) {
    try {
      // Invalidar tokens anteriores del mismo usuario
      await PasswordResetToken.updateMany(
        { userId, used: false },
        { used: true, usedAt: new Date() }
      );
      
      // Generar nuevo token
      const token = PasswordResetToken.generateToken();
      
      const resetToken = new PasswordResetToken({
        userId,
        email,
        token,
        requestIp
      });
      
      await resetToken.save();
      
      logger.info(`Token de recuperación creado para usuario ${userId}`);
      return resetToken;
    } catch (error) {
      logger.error('Error creando token de recuperación:', error);
      throw error;
    }
  }

  /**
   * Buscar token por el hash
   */
  async findByToken(token) {
    try {
      return await PasswordResetToken.findOne({ 
        token,
        used: false,
        expiresAt: { $gt: new Date() }
      }).populate('userId');
    } catch (error) {
      logger.error('Error buscando token:', error);
      throw error;
    }
  }

  /**
   * Marcar token como usado
   */
  async markAsUsed(tokenId, usedIp) {
    try {
      await PasswordResetToken.findByIdAndUpdate(tokenId, {
        used: true,
        usedAt: new Date(),
        usedIp
      });
      
      logger.info(`Token ${tokenId} marcado como usado`);
    } catch (error) {
      logger.error('Error marcando token como usado:', error);
      throw error;
    }
  }

  /**
   * Obtener tokens activos de un usuario
   */
  async getActiveTokensByUser(userId) {
    try {
      return await PasswordResetToken.find({
        userId,
        used: false,
        expiresAt: { $gt: new Date() }
      });
    } catch (error) {
      logger.error('Error obteniendo tokens activos:', error);
      throw error;
    }
  }

  /**
   * Limpiar tokens expirados manualmente (MongoDB lo hace automáticamente con TTL)
   */
  async cleanExpiredTokens() {
    try {
      const result = await PasswordResetToken.deleteMany({
        expiresAt: { $lt: new Date() }
      });
      
      logger.info(`Tokens expirados eliminados: ${result.deletedCount}`);
      return result.deletedCount;
    } catch (error) {
      logger.error('Error limpiando tokens expirados:', error);
      throw error;
    }
  }
}

module.exports = PasswordResetTokenRepository;


