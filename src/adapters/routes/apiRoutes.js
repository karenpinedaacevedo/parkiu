const express = require('express');
const { apiLimiter } = require('../middlewares/rateLimiting');
const UserRoutes = require('./userRoutes');
const AuthRoutes = require('./authRoutes');
const PasswordResetRoutes = require('./passwordResetRoutes');
const HourSuggestionsRoutes = require('./hourSuggestionsRoutes');
const SystemAlertsRoutes = require('./systemAlertsRoutes');
const ParkingRoutes = require('./parkingRoutes'); // Rutas unificadas de parqueadero
const MobileRoutes = require('./mobileRoutes');
const PublicRoutes = require('./publicRoutes'); // API pública para app móvil
const HealthRoutes = require('./healthRoutes');
const SimulationRoutes = require('./simulationRoutes');
const TestRoutes = require('./testRoutes');
const ReservationRoutes = require('./reservationRoutes');
const ReportRoutes = require('./reportRoutes'); // MANTENER: Para backward compatibility temporal
const AnalyticsRoutes = require('./analyticsRoutes'); // Análisis y métricas
const AlertsRoutes = require('./alertsRoutes'); // Alertas y recomendaciones
const LayoutRoutes = require('./layoutRoutes');
const ColorRoutes = require('./colorRoutes');
const AuditRoutes = require('./auditRoutes');
const RecommendationRuleRoutes = require('./recommendationRuleRoutes');
const DeviceRoutes = require('./deviceRoutes');
const PermissionRoutes = require('./permissionRoutes');
const RoleRoutes = require('./roleRoutes');

const router = express.Router();

module.exports = ({ authService, tokenBlacklist, io, autoAlertService }) => {
    // Rutas públicas (sin autenticación ni rate limiting)
    router.use(HealthRoutes()); // Healthcheck público
    router.use('/test', TestRoutes); // Rutas de prueba
    router.use('/auth', PasswordResetRoutes); // Recuperación de contraseña (público)
    router.use('/public', PublicRoutes); // API pública para app móvil (sin autenticación)
    
    // ⭐ RATE LIMITING: Proteger todas las rutas API (100 req/15min)
    router.use(apiLimiter);
    
    // ============================================
    // RUTAS PRINCIPALES (NUEVA ESTRUCTURA)
    // ============================================
    router.use(ParkingRoutes({ authService, tokenBlacklist, io }));
    router.use(AnalyticsRoutes({ authService, tokenBlacklist }));
    router.use(AlertsRoutes({ authService, tokenBlacklist }));
    
    // ============================================
    // RUTAS PROTEGIDAS
    // ============================================
    router.use(UserRoutes({ authService, tokenBlacklist, io }));
    router.use(AuthRoutes({ authService, tokenBlacklist }));
    router.use(HourSuggestionsRoutes({ authService, tokenBlacklist }));
    router.use('/system-alerts', SystemAlertsRoutes({ authService, tokenBlacklist, autoAlertService }));
    router.use(SimulationRoutes({ authService, tokenBlacklist, io }));
    router.use('/reservations', ReservationRoutes({ authService, tokenBlacklist, io }));
    router.use('/layout', LayoutRoutes({ authService, tokenBlacklist }));
    router.use('/colors', ColorRoutes({ authService, tokenBlacklist }));
    router.use(AuditRoutes({ authService, tokenBlacklist }));
    router.use(RecommendationRuleRoutes({ authService, tokenBlacklist }));
    router.use('/devices', DeviceRoutes({ authService, tokenBlacklist, io }));
    router.use('/permissions', PermissionRoutes({ authService, tokenBlacklist }));
    router.use('/roles', RoleRoutes({ authService, tokenBlacklist }));
    router.use(MobileRoutes({ io }));
    
    // ============================================
    // BACKWARD COMPATIBILITY (temporal)
    // ============================================
    router.use('/reports', ReportRoutes({ authService, tokenBlacklist })); // MANTENER: Usa Analytics y Alerts internamente
    router.use('/admin/permissions', PermissionRoutes({ authService, tokenBlacklist })); // LEGACY: Usar /api/permissions
    router.use('/admin/roles', RoleRoutes({ authService, tokenBlacklist })); // LEGACY: Usar /api/roles
    
    return router;
};
