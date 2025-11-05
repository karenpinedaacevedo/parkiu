const logger = require('../../../../../utils/logger');

/**
 * Handler para exportar datos de usuarios
 * Sigue el patrón CQRS para mantener consistencia arquitectónica
 */
class ExportUsersDataHandler {
  constructor(userRepository, roleRepository) {
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
  }

  /**
   * Ejecutar query para exportar usuarios
   * @param {ExportUsersDataQuery} query - Query con filtros opcionales
   * @returns {Promise<Object>} - Objeto con headers y data para CSV
   */
  async handle(query) {
    try {
      logger.info('Exportando datos de usuarios');
      
      // Obtener usuarios según filtros
      const filters = query.filters || {};
      const usuarios = await this.userRepository.getAllForExport(filters);
      
      // ✅ Usar roleRepository en lugar de acceso directo al modelo
      const roles = await this.roleRepository.getAll({});
      const roleMap = roles.reduce((map, role) => {
        map[role.code] = role.name;
        return map;
      }, {});
      
      // Definir headers del CSV
      const headers = ['Username', 'Nombre Completo', 'Email', 'Rol', 'Estado', 'Fecha Creación'];
      
      // Mapear datos
      const data = usuarios.map(u => {
        const nombreCompleto = `${u.name || ''} ${u.lastName || ''}`.trim() || 'Sin nombre';
        const fechaCreacion = u.createdDate 
          ? new Date(u.createdDate).toLocaleDateString('es-CO')
          : 'N/A';
        
        // Obtener nombre legible del rol
        const roleName = roleMap[u.role] || u.role || 'Usuario';
        
        return [
          u.username || 'N/A',
          nombreCompleto,
          u.email,
          roleName,
          u.isActive ? 'Activo' : 'Inactivo',
          fechaCreacion
        ];
      });
      
      logger.info(`${data.length} usuarios preparados para exportación`);
      
      return {
        headers,
        data,
        filename: 'usuarios'
      };
    } catch (error) {
      logger.error('Error en ExportUsersDataHandler:', error);
      throw new Error(`Error exportando usuarios: ${error.message}`);
    }
  }
}

module.exports = ExportUsersDataHandler;

