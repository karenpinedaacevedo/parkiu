const bcrypt = require('bcrypt');
const logger = require('../../../../../utils/logger');

class ChangePasswordHandler {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async handle(command) {
        try {
            logger.info(`🔐 Intentando cambiar contraseña para usuario: ${command.userId}`);

            // 1. Obtener usuario actual
            const user = await this.userRepository.findById(command.userId);
            
            if (!user) {
                logger.error(`❌ Usuario no encontrado: ${command.userId}`);
                throw new Error('Usuario no encontrado');
            }

            logger.info(`✅ Usuario encontrado: ${user.username}`);

            // 2. Verificar contraseña actual
            const isPasswordValid = await bcrypt.compare(command.currentPassword, user.password);
            
            if (!isPasswordValid) {
                logger.error(`❌ Contraseña actual incorrecta para usuario: ${user.username}`);
                throw new Error('Contraseña actual incorrecta');
            }

            logger.info(`✅ Contraseña actual verificada correctamente`);

            // 3. Validar que la nueva contraseña sea diferente de la actual
            const isSamePassword = await bcrypt.compare(command.newPassword, user.password);
            
            if (isSamePassword) {
                logger.error(`❌ La nueva contraseña es igual a la actual para usuario: ${user.username}`);
                throw new Error('La nueva contraseña debe ser diferente a la actual');
            }

            logger.info(`✅ Nueva contraseña es diferente de la actual`);

            // 4. Hashear nueva contraseña
            const hashedPassword = await bcrypt.hash(command.newPassword, 10);
            logger.info(`✅ Nueva contraseña hasheada`);

            // 5. Actualizar contraseña en base de datos
            await this.userRepository.updatePassword(command.userId, hashedPassword);
            
            logger.info(`✅ Contraseña actualizada exitosamente para usuario: ${user.username}`);

            return {
                success: true,
                message: 'Contraseña actualizada correctamente'
            };

        } catch (error) {
            logger.error(`❌ Error al cambiar contraseña: ${error.message}`);
            throw error;
        }
    }
}

module.exports = ChangePasswordHandler;

