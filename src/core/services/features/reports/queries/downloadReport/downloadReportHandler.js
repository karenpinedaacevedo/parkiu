const logger = require('../../../../../utils/logger');

/**
 * Handler para descargar un reporte generado
 * 
 * NOTA: Actualmente no hay tabla de reportes generados.
 *       Este handler retorna 404 hasta que se implemente el almacenamiento.
 */
class DownloadReportHandler {
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  /**
   * Ejecutar query
   * @param {DownloadReportQuery} query
   * @returns {Promise<Object>}
   */
  async handle(query) {
    try {
      logger.info(`Buscando reporte con ID: ${query.reportId}`);
      
      // TODO: Implementar cuando exista tabla de reportes generados
      // const reporte = await this.reportRepository.findById(query.reportId);
      // if (!reporte) {
      //   throw new Error('Reporte no encontrado');
      // }
      // return reporte;
      
      // Por ahora, retornar error indicando que no está implementado
      throw new Error('Reporte no encontrado. Use la función de exportación para generar reportes.');
    } catch (error) {
      logger.error('Error descargando reporte:', error);
      throw error;
    }
  }
}

module.exports = DownloadReportHandler;

