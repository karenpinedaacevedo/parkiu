const UserMapper = require('../../../../mapping/userMapper');

/**
 * Normaliza texto removiendo acentos y convirtiendo a minúsculas
 * @param {string} text - Texto a normalizar
 * @returns {string} - Texto normalizado
 */
function normalizeText(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

class GetAllUsersHandler {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async handle(query) {
        const { pageSize = 10, lastVisible = null, filters = {} } = query;
        const { page, limit, role, isActive, searchTerm } = filters;

        // Log para debugging
        if (role) {
            console.log('🔍 Filtrando por rol:', role);
        }

        // Obtener todos los usuarios (sin paginación por ahora para filtrado)
        const { users } = await this.userRepository.getAll(1000, null);

        // Mapear usuarios con detalles del rol
        let usersWithRoles = await Promise.all(
            users.map(user => UserMapper.toClient(user, true))
        );

        console.log('📊 Total usuarios antes de filtrar:', usersWithRoles.length);
        if (role) {
            console.log('🔍 Roles únicos en usuarios:', [...new Set(usersWithRoles.map(u => u.role))]);
        }

        // Aplicar filtros en el handler (lógica de dominio)
        if (role) {
            // Comparación case-insensitive y normalizada
            const roleUpper = role.toUpperCase();
            usersWithRoles = usersWithRoles.filter(user => {
                const userRoleUpper = (user.role || '').toUpperCase();
                const matches = userRoleUpper === roleUpper;
                if (!matches) {
                    console.log(`❌ No match: "${userRoleUpper}" !== "${roleUpper}"`);
                }
                return matches;
            });
            console.log('✅ Usuarios después de filtrar por rol:', usersWithRoles.length);
        }

        if (isActive !== undefined) {
            usersWithRoles = usersWithRoles.filter(user => user.isActive === isActive);
        }

        if (searchTerm) {
            const search = normalizeText(searchTerm);
            usersWithRoles = usersWithRoles.filter(user => 
                normalizeText(user.name).includes(search) ||
                normalizeText(user.lastName).includes(search) ||
                normalizeText(user.email).includes(search) ||
                normalizeText(user.username).includes(search)
            );
        }

        // Aplicar paginación
        const currentPage = parseInt(page) || 1;
        const currentLimit = parseInt(limit) || pageSize;
        const total = usersWithRoles.length;
        const startIndex = (currentPage - 1) * currentLimit;
        const endIndex = startIndex + currentLimit;
        const paginatedUsers = usersWithRoles.slice(startIndex, endIndex);

        return {
            users: paginatedUsers,
            total,
            page: currentPage,
            limit: currentLimit,
            lastVisible: null,
        };
    }
}

module.exports = GetAllUsersHandler;
