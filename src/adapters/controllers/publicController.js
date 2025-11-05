/**
 * Public Controller
 * Maneja endpoints públicos sin autenticación para la app móvil
 */

const ParkingCellRepository = require('../../infrastructure/repositories/parkingCellRepository');
const HourSuggestionRepository = require('../../infrastructure/repositories/hourSuggestionRepository');
const ParkingLayoutRepository = require('../../infrastructure/repositories/parkingLayoutRepository');
const ColorConfigurationRepository = require('../../infrastructure/repositories/colorConfigurationRepository');
const logger = require('../../core/utils/logger');

class PublicController {
  constructor() {
    this.parkingCellRepository = new ParkingCellRepository();
    this.hourSuggestionRepository = new HourSuggestionRepository();
    this.parkingLayoutRepository = new ParkingLayoutRepository();
    this.colorConfigurationRepository = new ColorConfigurationRepository();
  }

  /**
   * GET /api/public/parking-status
   * Obtiene el estado actual de todas las celdas de parqueo
   */
  async getParkingStatus(req, res) {
    try {
      logger.info('📱 [PUBLIC] Solicitando estado del parqueadero');

      // Obtener todas las celdas
      const cells = await this.parkingCellRepository.getAll();

      // Calcular resumen
      const summary = {
        total: cells.length,
        available: cells.filter(c => c.state === 'disponible').length,
        occupied: cells.filter(c => c.state === 'ocupado').length,
        reserved: cells.filter(c => c.state === 'reservado').length,
        disabled: cells.filter(c => c.state === 'inhabilitado').length,
      };

      // Formatear respuesta para app móvil
      const response = {
        cells: cells.map(cell => ({
          id: cell.id,
          idStatic: cell.idStatic,
          state: cell.state,
          type: cell.type || 'estacionamiento',
        })),
        summary,
        lastUpdate: new Date().toISOString(),
      };

      logger.info(`✅ [PUBLIC] Estado enviado: ${summary.available}/${summary.total} disponibles`);
      return res.status(200).json(response);
    } catch (error) {
      logger.error('❌ [PUBLIC] Error obteniendo estado del parqueadero:', error);
      return res.status(500).json({
        error: 'Error al obtener el estado del parqueadero',
        message: error.message,
      });
    }
  }

  /**
   * GET /api/public/hour-suggestions
   * Obtiene las sugerencias de horarios para la app móvil
   */
  async getHourSuggestions(req, res) {
    try {
      logger.info('📱 [PUBLIC] Solicitando sugerencias de horarios');

      // Obtener todas las sugerencias activas
      const suggestions = await this.hourSuggestionRepository.getAll();

      // Filtrar solo las activas y formatear para app móvil
      const activeSuggestions = suggestions
        .filter(s => s.isActive)
        .map(s => ({
          day: s.dayOfWeek,
          recommendedHours: s.suggestedHours,
          reason: s.reason || 'Basado en patrones históricos',
        }));

      logger.info(`✅ [PUBLIC] ${activeSuggestions.length} sugerencias enviadas`);
      return res.status(200).json({
        suggestions: activeSuggestions,
        lastUpdate: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('❌ [PUBLIC] Error obteniendo sugerencias:', error);
      return res.status(500).json({
        error: 'Error al obtener las sugerencias de horarios',
        message: error.message,
      });
    }
  }

  /**
   * GET /api/public/layout
   * Obtiene el layout activo y la configuración de colores
   */
  async getLayoutAndColors(req, res) {
    try {
      logger.info('📱 [PUBLIC] Solicitando layout y colores');

      // Obtener layout activo
      const layout = await this.parkingLayoutRepository.getActiveLayout();
      
      if (!layout) {
        logger.warn('⚠️ [PUBLIC] No hay layout activo configurado');
        return res.status(404).json({
          error: 'No hay un layout de parqueadero configurado',
          message: 'El administrador debe configurar primero la distribución del parqueadero',
        });
      }

      // Obtener configuración de colores activa
      const colorConfigs = await this.colorConfigurationRepository.getAll();
      const activeColorConfig = colorConfigs.find(c => c.isActive) || colorConfigs[0];

      // Formatear colores para Flutter
      let colorMap = {};
      if (activeColorConfig && activeColorConfig.colors) {
        // Mapear colores desde el objeto colors del ColorConfiguration
        Object.entries(activeColorConfig.colors).forEach(([key, colorData]) => {
          colorMap[key] = {
            hex: colorData.hex || '#808080',
            label: key,
          };
        });
      } else {
        // Colores por defecto si no hay configuración
        colorMap = {
          disponible: { hex: '#22c55e', label: 'Disponible' },
          ocupada: { hex: '#ef4444', label: 'Ocupado' },
          reservada: { hex: '#eab308', label: 'Reservado' },
          entrada: { hex: '#3b82f6', label: 'Entrada' },
          salida: { hex: '#a855f7', label: 'Salida' },
          entradaSalida: { hex: '#f59e0b', label: 'Entrada/Salida' },
          inhabilitada: { hex: '#9ca3af', label: 'Inhabilitado' },
          vacia: { hex: '#ffffff', label: 'Vacío' },
        };
      }

      // Calcular número de columnas del grid
      const maxCol = Math.max(...layout.grid.map(cell => cell.col));
      const columns = maxCol + 1;

      // Transformar grid plano a matriz 2D para Flutter
      // Crear matriz vacía
      const gridMatrix = Array(layout.rows).fill(null).map(() => Array(columns).fill(null));
      
      // Llenar matriz con cellNumbers o identificadores
      layout.grid.forEach(cell => {
        if (cell.type === 'parking' && cell.cellNumber) {
          gridMatrix[cell.row][cell.col] = cell.cellNumber.toString();
        } else {
          gridMatrix[cell.row][cell.col] = `${cell.type}-${cell.row}-${cell.col}`;
        }
      });

      // Respuesta formateada
      const response = {
        layout: {
          id: layout._id?.toString(),
          rows: layout.rows,
          columns: columns,
          grid: gridMatrix,
          name: layout.name || 'Parqueadero Principal',
          isActive: true,
        },
        colors: colorMap,
        lastUpdate: new Date().toISOString(),
      };

      logger.info(`✅ [PUBLIC] Layout ${layout.rows}x${columns} y ${Object.keys(colorMap).length} colores enviados`);
      return res.status(200).json(response);
    } catch (error) {
      logger.error('❌ [PUBLIC] Error obteniendo layout y colores:', error);
      return res.status(500).json({
        error: 'Error al obtener la configuración del parqueadero',
        message: error.message,
      });
    }
  }

  /**
   * GET /api/public/health
   * Health check para verificar que el API público está funcionando
   */
  async healthCheck(req, res) {
    try {
      return res.status(200).json({
        status: 'ok',
        service: 'Parkiu Public API',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }
}

module.exports = new PublicController();

