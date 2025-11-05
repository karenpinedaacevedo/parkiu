const bcrypt = require('bcrypt');
const UserMapper = require('../../../../mapping/userMapper');

class UpdateUserHandler {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async handle(command) {
        if (!command.id) {
            throw new Error('El ID del usuario es obligatorio');
        }

        const userUpdates = {};

        if (command.email) {
            userUpdates.email = command.email;
        }

        if (command.name) {
            userUpdates.name = command.name;
        }

        if (command.lastName) {
            userUpdates.lastName = command.lastName;
        }

        if (command.role) {
            // Normalizar el rol a minúsculas (frontend envía mayúsculas, DB espera minúsculas)
            userUpdates.role = command.role.toLowerCase();
        }

        // Solo actualizar permisos si vienen Y no están vacíos
        if (command.permissions && Array.isArray(command.permissions) && command.permissions.length > 0) {
            userUpdates.permissions = command.permissions;
        }

        // Actualizar isActive si viene en el comando (puede ser true o false)
        if (typeof command.isActive === 'boolean') {
            userUpdates.isActive = command.isActive;
        }

        if (command.password) {
            const hashedPassword = await bcrypt.hash(command.password, 10);
            userUpdates.password = hashedPassword;
        }

        const updatedUser = await this.userRepository.update(command.id, userUpdates);

        const clientUser = UserMapper.toClient(updatedUser);

        return clientUser;
    }
}

module.exports = UpdateUserHandler;
