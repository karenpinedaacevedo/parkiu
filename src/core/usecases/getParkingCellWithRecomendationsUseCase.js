class GetParkingCellWithRecomendationsUseCase {
    constructor(getAllParkingCellHandler, getRecommendationsHandler) {
        this.getAllParkingCellHandler = getAllParkingCellHandler;
        this.getRecommendationsHandler = getRecommendationsHandler;
    }

    async execute() {
        const parkingCells = await this.getAllParkingCellHandler.handle();

        // Deshabilitar recomendaciones temporalmente para evitar timeout
        // Las recomendaciones se pueden obtener por un endpoint separado
        const recommendations = [];

        return {
            parkingCells,
            recommendations
        };
    }
}

module.exports = GetParkingCellWithRecomendationsUseCase;
