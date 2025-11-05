const logger = require('../../../../../utils/logger');

class ResetColorConfigHandler {
  constructor(colorConfigurationRepository) {
    this.colorConfigurationRepository = colorConfigurationRepository;
  }

  async handle(command) {
    logger.info('🔄 [ResetColorConfigHandler] Restableciendo configuración de colores a valores por defecto');

    const defaultColors = this.getDefaultColors();

    // Buscar configuración activa
    let config = await this.colorConfigurationRepository.getActive();

    if (!config) {
      // Si no existe, crear una nueva con valores por defecto
      logger.info('🔄 No existe configuración, creando con valores por defecto');
      config = await this.colorConfigurationRepository.create({
        name: 'default',
        isActive: true,
        colors: defaultColors,
        createdBy: command.userId
      });
    } else {
      // Restablecer a valores por defecto
      logger.info('🔄 Restableciendo a valores por defecto');
      config = await this.colorConfigurationRepository.upsertActive({
        colors: defaultColors,
        lastModifiedBy: command.userId,
        updatedAt: new Date()
      });
    }

    logger.info('✅ Configuración restablecida a valores por defecto');
    return config;
  }

  getDefaultColors() {
    return {
      disponible: {
        background: 'bg-green-100',
        border: 'border-green-500',
        text: 'text-green-700',
        hex: '#22c55e'
      },
      ocupada: {
        background: 'bg-red-100',
        border: 'border-red-500',
        text: 'text-red-700',
        hex: '#ef4444'
      },
      reservada: {
        background: 'bg-yellow-100',
        border: 'border-yellow-500',
        text: 'text-yellow-700',
        hex: '#eab308'
      },
      entrada: {
        background: 'bg-blue-100',
        border: 'border-blue-500',
        text: 'text-blue-700',
        hex: '#3b82f6'
      },
      salida: {
        background: 'bg-purple-100',
        border: 'border-purple-500',
        text: 'text-purple-700',
        hex: '#a855f7'
      },
      entradaSalida: {
        background: 'bg-amber-100',
        border: 'border-amber-500',
        text: 'text-amber-700',
        hex: '#f59e0b'
      },
      inhabilitada: {
        background: 'bg-gray-200',
        border: 'border-gray-400',
        text: 'text-gray-600',
        hex: '#9ca3af'
      },
      vacia: {
        background: 'bg-white',
        border: 'border-gray-300',
        text: 'text-gray-500',
        hex: '#ffffff'
      }
    };
  }
}

module.exports = ResetColorConfigHandler;

