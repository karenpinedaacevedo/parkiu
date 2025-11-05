class GetUserStatsHandler {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async handle(query) {
        try {
            console.log('📊 Iniciando cálculo de estadísticas de usuarios...');
            const startTime = Date.now();
            
            // Usar agregación de MongoDB para obtener todas las estadísticas en una sola consulta
            const stats = await this.userRepository.getStatsAggregation();
            
            const endTime = Date.now();
            console.log(`✅ Estadísticas calculadas en ${endTime - startTime}ms`);
            
            return stats;
        } catch (error) {
            console.error('❌ Error en getUserStatsHandler:', error);
            throw new Error(`Error obteniendo estadísticas de usuarios: ${error.message}`);
        }
    }
}

module.exports = GetUserStatsHandler;
