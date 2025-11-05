const UserNotFoundError = require('../../../../../errors/userNotFoundError');

class ToggleUserStatusHandler {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async handle(command) {
        const userId = command.getUserId();
        
        console.log('🔍 ToggleUserStatusHandler: Iniciando toggle para usuario:', userId);
        
        // Obtener el usuario actual
        const currentUser = await this.userRepository.getById(userId);
        if (!currentUser) {
            throw new UserNotFoundError(`Usuario con ID ${userId} no encontrado`);
        }

        console.log('👤 Usuario actual:', {
            id: currentUser.id,
            username: currentUser.username,
            isActive: currentUser.isActive
        });

        // Cambiar el estado
        const newStatus = !currentUser.isActive;
        console.log('🔄 Cambiando estado de', currentUser.isActive, 'a', newStatus);
        
        const updatedUser = await this.userRepository.update(userId, { isActive: newStatus });
        
        console.log('✅ Usuario actualizado:', {
            id: updatedUser.id,
            username: updatedUser.username,
            isActive: updatedUser.isActive
        });

        // Mapear a formato de respuesta
        return {
            id: updatedUser.id,
            username: updatedUser.username,
            email: updatedUser.email,
            name: updatedUser.name,
            lastName: updatedUser.lastName,
            role: updatedUser.role,
            isActive: newStatus, // Usar el nuevo estado calculado
            permissions: updatedUser.permissions,
            createdDate: updatedUser.createdDate,
            lastModifiedDate: updatedUser.lastModifiedDate
        };
    }
}

module.exports = ToggleUserStatusHandler;
