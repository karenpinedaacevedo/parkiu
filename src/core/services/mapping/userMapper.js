const User = require('../../domain/user');

class UserMapper {
    static toDomain(userDocument) {
        if (!userDocument) return userDocument;
        return new User({
            id: userDocument._id ? userDocument._id.toString() : userDocument.id,
            createdDate: userDocument.createdDate,
            createdBy: userDocument.createdBy,
            lastModifiedDate: userDocument.lastModifiedDate,
            lastModifiedBy: userDocument.lastModifiedBy,
            username: userDocument.username,
            email: userDocument.email,
            password: userDocument.password,
            name: userDocument.name,
            lastName: userDocument.lastName,
            role: userDocument.role,
            permissions: userDocument.permissions || [],
            isActive: userDocument.isActive !== undefined ? userDocument.isActive : true
        });
    }

    static toPersistence(user) {
        return {
            createdDate: user.createdDate,
            createdBy: user.createdBy,
            lastModifiedDate: user.lastModifiedDate,
            lastModifiedBy: user.lastModifiedBy,
            username: user.username,
            email: user.email,
            password: user.password,
            name: user.name,
            lastName: user.lastName,
            role: user.role,
            permissions: user.permissions || []
        };
    }

    static async toClient(user, includeRoleDetails = false) {
        if (!user) return user;
        
        const clientUser = {
            id: user.id,
            username: user.username,
            email: user.email,
            name: user.name,
            lastName: user.lastName,
            role: user.role,
            permissions: user.permissions || [],
            isActive: user.isActive !== undefined ? user.isActive : true,
            createdAt: user.createdDate,
            updatedAt: user.lastModifiedDate
        };

        // Si se solicita, incluir detalles del rol (nombre legible)
        if (includeRoleDetails && user.role) {
            try {
                const Role = require('../../../infrastructure/database/models/Role');
                const roleDetails = await Role.findOne({ code: user.role }).lean();
                
                if (roleDetails) {
                    clientUser.roleName = roleDetails.name;
                }
            } catch (error) {
                // Si falla, simplemente no incluimos el roleName
                console.warn('No se pudo obtener detalles del rol:', error.message);
            }
        }

        return clientUser;
    }
}

module.exports = UserMapper;
