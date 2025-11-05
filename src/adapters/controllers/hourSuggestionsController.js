const logger = require('../../core/utils/logger');

class HourSuggestionsController {
    constructor(getHourSuggestionsHandler) {
        this.getHourSuggestionsHandler = getHourSuggestionsHandler;
    }

    async getHourSuggestions(req, res) {
        try {
            logger.info('📊 Obteniendo sugerencias de horarios...');

            const suggestions = await this.getHourSuggestionsHandler.handle();

            logger.info(`✅ ${suggestions.length} sugerencias generadas`);

            return res.status(200).json({ 
                success: true,
                data: suggestions 
            });
        } catch (error) {
            logger.error('Error al obtener sugerencias de horarios', { error: error.message });
            return res.status(500).json({
                success: false,
                message: 'Error interno al generar sugerencias de horarios',
                error: error.message
            });
        }
    }
}

module.exports = HourSuggestionsController;


