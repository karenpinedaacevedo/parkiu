const { DateTime } = require('luxon');

const START_HOUR = 8;
const END_HOUR = 20;
const MAX_CAPACITY_PER_HOUR = 61; // Capacidad real del parqueadero
const LOW_OCCUPANCY_THRESHOLD = 80; // Porcentaje de ocupación para recomendar

/**
 * Handler para generar sugerencias de horarios basadas en ocupación histórica
 * Analiza los datos históricos y sugiere horarios con baja ocupación (<80%)
 */
class GetHourSuggestionsHandler {
    constructor(historicalRecordRepository) {
        this.historicalRecordRepository = historicalRecordRepository;
    }

    async handle() {
        const data = await this.historicalRecordRepository.getAll();
        const occupancyMap = {};

        // Procesar registros históricos para calcular ocupación por día y hora
        for (const record of data) {
            const start = DateTime.fromISO(record.startTime, { zone: 'utc' });
            const end = DateTime.fromISO(record.endTime, { zone: 'utc' });

            let cursor = start.startOf('hour');

            while (cursor < end) {
                const hour = cursor.hour;
                const day = cursor.setLocale('es').toFormat('cccc');

                // Saltar domingos
                if (day.toLowerCase() === 'domingo') {
                    cursor = cursor.plus({ hours: 1 });
                    continue;
                }

                // Solo considerar horas de operación
                if (hour >= START_HOUR && hour < END_HOUR) {
                    const hourStr = `${hour.toString().padStart(2, '0')}:00`;

                    occupancyMap[day] = occupancyMap[day] || {};
                    occupancyMap[day][hourStr] = (occupancyMap[day][hourStr] || 0) + 1;
                }

                cursor = cursor.plus({ hours: 1 });
            }
        }

        const suggestions = [];

        // Generar sugerencias para cada día
        for (const day of Object.keys(occupancyMap)) {
            const recommendedHours = [];

            for (let hour = START_HOUR; hour < END_HOUR; hour++) {
                const hourStr = `${hour.toString().padStart(2, '0')}:00`;
                const occupiedCells = occupancyMap[day]?.[hourStr] || 0;
                const occupancyRate = (occupiedCells / MAX_CAPACITY_PER_HOUR) * 100;

                // Recomendar horas con ocupación baja
                if (occupancyRate < LOW_OCCUPANCY_THRESHOLD) {
                    recommendedHours.push({
                        hour: hourStr,
                        occupancyRate: Math.round(occupancyRate),
                        availableSpaces: MAX_CAPACITY_PER_HOUR - occupiedCells
                    });
                }
            }

            if (recommendedHours.length > 0) {
                suggestions.push({ 
                    day, 
                    suggestions: recommendedHours,
                    totalSuggestions: recommendedHours.length
                });
            }
        }

        // Ordenar por día de la semana
        const dayOrder = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
        suggestions.sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));

        return suggestions;
    }
}

module.exports = GetHourSuggestionsHandler;


