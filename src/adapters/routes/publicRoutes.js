/**
 * Public Routes
 * Rutas públicas sin autenticación para la app móvil
 */

const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

/**
 * @route   GET /api/public/health
 * @desc    Health check del API público
 * @access  Public
 */
router.get('/health', (req, res) => publicController.healthCheck(req, res));

/**
 * @route   GET /api/public/parking-status
 * @desc    Obtiene el estado actual de todas las celdas de parqueo
 * @access  Public
 * @returns {Object} { cells: [], summary: {}, lastUpdate: ISO8601 }
 */
router.get('/parking-status', (req, res) => publicController.getParkingStatus(req, res));

/**
 * @route   GET /api/public/hour-suggestions
 * @desc    Obtiene las sugerencias de mejores horarios para parquear
 * @access  Public
 * @returns {Object} { suggestions: [], lastUpdate: ISO8601 }
 */
router.get('/hour-suggestions', (req, res) => publicController.getHourSuggestions(req, res));

/**
 * @route   GET /api/public/layout
 * @desc    Obtiene el layout activo del parqueadero y la configuración de colores
 * @access  Public
 * @returns {Object} { layout: {}, colors: {}, lastUpdate: ISO8601 }
 */
router.get('/layout', (req, res) => publicController.getLayoutAndColors(req, res));

module.exports = router;

