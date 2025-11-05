const logger = require('../../../../../utils/logger');

class GetActiveColorConfigHandler {
  constructor(colorConfigurationRepository) {
    this.colorConfigurationRepository = colorConfigurationRepository;
  }

  async handle(query) {
    logger.info('📊 [GetActiveColorConfigHandler] Obteniendo configuración de colores activa');

    let config = await this.colorConfigurationRepository.getActive();

    // Si no existe configuración, crear una por defecto
    if (!config) {
      logger.info('📊 No existe configuración, creando por defecto');
      config = await this.colorConfigurationRepository.create({
        name: 'default',
        isActive: true,
        colors: this.getDefaultColors()
      });
    }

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

module.exports = GetActiveColorConfigHandler;

