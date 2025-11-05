const logger = require('../../../../../utils/logger');

/**
 * Handler para exportar datos de reportes
 */
class ExportDataHandler {
  constructor(parkingCellRepository, reservationRepository, userRepository, exportUsersDataHandler) {
    this.parkingCellRepository = parkingCellRepository;
    this.reservationRepository = reservationRepository;
    this.userRepository = userRepository;
    this.exportUsersDataHandler = exportUsersDataHandler;
  }

  /**
   * Ejecutar command
   * @param {ExportDataCommand} command
   * @returns {Promise<Object>}
   */
  async handle(command) {
    try {
      logger.info('Exportando datos de reportes');
      
      const { formato, tipo, filtros } = command;
      
      // Validar formato
      if (formato !== 'csv') {
        throw new Error('Solo se soporta formato CSV por ahora');
      }
      
      let data = [];
      let headers = [];
      let filename = 'reporte';
      
      // Obtener datos según el tipo
      switch (tipo) {
        case 'ocupacion':
          const celdas = await this.parkingCellRepository.getAll();
          
          headers = ['ID', 'Estado', 'Ubicación', 'Zona'];
          data = celdas.map(c => [
            c.id || c._id,
            c.state || 'desconocido',
            c.location || 'N/A',
            c.zone || 'N/A'
          ]);
          filename = 'ocupacion';
          break;
          
        case 'usuarios':
          // Usar handler CQRS existente
          const ExportUsersDataQuery = require('../../../users/command/exportUsersData/exportUsersDataQuery');
          const query = new ExportUsersDataQuery(filtros || {});
          const result = await this.exportUsersDataHandler.handle(query);
          
          headers = result.headers;
          data = result.data;
          filename = result.filename;
          break;
          
        case 'reservas':
          const reservas = await this.reservationRepository.getAll();
          
          headers = ['ID', 'Usuario', 'Celda', 'Inicio', 'Fin', 'Estado', 'Prioridad'];
          data = reservas.map(r => [
            r._id || r.id,
            r.userName,
            r.cellLocation || r.cellId,
            new Date(r.startTime).toLocaleString('es-CO'),
            new Date(r.endTime).toLocaleString('es-CO'),
            r.status,
            r.priority || 'media'
          ]);
          filename = 'reservas';
          break;
          
        case 'completo':
          // Exportar un resumen general
          const celdasCompleto = await this.parkingCellRepository.getAll();
          const usuariosCompleto = await this.userRepository.getAllActive();
          const reservasCompleto = await this.reservationRepository.getAll();
          
          headers = ['Métrica', 'Valor'];
          data = [
            ['Total Celdas', celdasCompleto.length],
            ['Celdas Ocupadas', celdasCompleto.filter(c => c.state === 'ocupado').length],
            ['Celdas Disponibles', celdasCompleto.filter(c => c.state === 'disponible').length],
            ['Celdas Inhabilitadas', celdasCompleto.filter(c => c.state === 'inhabilitado').length],
            ['Total Usuarios', usuariosCompleto.length],
            ['Total Reservas', reservasCompleto.length],
            ['Reservas Activas', reservasCompleto.filter(r => r.status === 'active').length],
            ['Reservas Completadas', reservasCompleto.filter(r => r.status === 'completed').length],
            ['Reservas Canceladas', reservasCompleto.filter(r => r.status === 'cancelled').length]
          ];
          filename = 'reporte-completo';
          break;
          
        default:
          throw new Error('Tipo de reporte no válido');
      }
      
      // Generar CSV
      const csvRows = [];
      csvRows.push(headers.join(','));
      
      for (const row of data) {
        const values = row.map(val => {
          const escaped = ('' + val).replace(/"/g, '\\"');
          return `"${escaped}"`;
        });
        csvRows.push(values.join(','));
      }
      
      const csvContent = csvRows.join('\n');
      
      logger.info('Datos exportados exitosamente:', {
        tipo,
        formato,
        registros: data.length
      });
      
      return {
        csvContent,
        filename,
        registros: data.length
      };
    } catch (error) {
      logger.error('Error exportando datos:', error);
      throw new Error(`Error exportando datos: ${error.message}`);
    }
  }
}

module.exports = ExportDataHandler;

