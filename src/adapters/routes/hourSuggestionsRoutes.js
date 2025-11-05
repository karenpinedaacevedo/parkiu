const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');
const HourSuggestionsController = require('../controllers/hourSuggestionsController');
const HistoricalRecordRepository = require('../../infrastructure/repositories/historicalRecordRepository');

const GetHourSuggestionsHandler = require('../../core/services/features/hourSuggestions/queries/getHourSuggestions/getHourSuggestionsHandler');

module.exports = ({ authService, tokenBlacklist }) => {
    const router = express.Router();

    const historicalRecordRepository = new HistoricalRecordRepository();
    const getHourSuggestionsHandler = new GetHourSuggestionsHandler(historicalRecordRepository);
    const hourSuggestionsController = new HourSuggestionsController(getHourSuggestionsHandler);

    // GET /api/hour-suggestions - Obtener sugerencias de horarios basadas en ocupación histórica
    router.get('/hour-suggestions', 
        authMiddleware(authService, tokenBlacklist), 
        requirePermission(PERMISSIONS.CAN_VIEW_RECOMMENDATIONS), 
        (req, res) => hourSuggestionsController.getHourSuggestions(req, res)
    );

    return router;
};


