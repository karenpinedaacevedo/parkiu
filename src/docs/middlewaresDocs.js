/**
 * Middlewares Documentation
 * 
 * Documentación de los middlewares del sistema (Rate Limiting, Validaciones, etc)
 * 
 * @module docs/middlewaresDocs
 */

/**
 * @swagger
 * components:
 *   info:
 *     x-middlewares:
 *       rate-limiting:
 *         description: |
 *           Sistema de rate limiting para proteger la API de abuso.
 *           
 *           **Configuraciones:**
 *           
 *           1. **API General** (apiLimiter)
 *              - Límite: 100 requests / 15 minutos
 *              - Aplica a: Todas las rutas protegidas de la API
 *              - Excluye: /health, /test, /public, /auth/login
 *           
 *           2. **Autenticación** (authLimiter)
 *              - Límite: 5 requests / 15 minutos
 *              - Aplica a: /auth/login, /auth/refresh-token, /auth/refresh
 *              - Propósito: Prevenir ataques de fuerza bruta
 *           
 *           **Headers de Respuesta:**
 *           - `X-RateLimit-Limit`: Límite máximo de requests
 *           - `X-RateLimit-Remaining`: Requests restantes
 *           - `X-RateLimit-Reset`: Timestamp de reset
 *           
 *           **Respuesta al exceder el límite:**
 *           ```json
 *           {
 *             "message": "Too many requests from this IP, please try again after 15 minutes"
 *           }
 *           ```
 *           Status Code: 429 (Too Many Requests)
 *       
 *       request-logger:
 *         description: |
 *           Middleware de logging estructurado para todos los requests HTTP.
 *           
 *           **Datos capturados:**
 *           - Método HTTP (GET, POST, PUT, DELETE, etc)
 *           - URL completa del request
 *           - Status code de la respuesta
 *           - Tiempo de respuesta en milisegundos
 *           - IP del cliente
 *           - User Agent
 *           - ID del usuario autenticado (si aplica)
 *           
 *           **Ejemplo de log:**
 *           ```json
 *           {
 *             "level": "info",
 *             "message": "HTTP Request",
 *             "method": "GET",
 *             "url": "/api/parking/cells",
 *             "statusCode": 200,
 *             "responseTime": "45.234ms",
 *             "ip": "192.168.1.100",
 *             "userAgent": "Mozilla/5.0...",
 *             "userId": "507f1f77bcf86cd799439011",
 *             "timestamp": "2025-11-02T19:30:00.000Z"
 *           }
 *           ```
 *       
 *       validations:
 *         description: |
 *           Sistema de validación de inputs usando express-validator.
 *           
 *           **Validadores disponibles:**
 *           
 *           1. **Parking Validations**
 *              - `validateParkingCellUpdate`: Valida actualización de celda
 *              - `validateBulkParkingCellUpdate`: Valida actualización masiva
 *              - `validateGetParkingCells`: Valida query params de filtrado
 *           
 *           2. **Analytics Validations**
 *              - `validateDateRangeQuery`: Valida fechas en formato ISO8601
 *              - `validateExportData`: Valida parámetros de exportación
 *              - `validateDownloadReport`: Valida ID de reporte
 *           
 *           3. **Alerts Validations**
 *              - `validateMarkAlertAsResolved`: Valida resolución de alerta
 *              - `validateUpdateReportConfiguration`: Valida configuración
 *           
 *           **Formato de errores de validación:**
 *           ```json
 *           {
 *             "errors": [
 *               {
 *                 "msg": "El estado debe ser un string",
 *                 "param": "state",
 *                 "location": "body",
 *                 "value": 123
 *               }
 *             ]
 *           }
 *           ```
 *           Status Code: 400 (Bad Request)
 *       
 *       authentication:
 *         description: |
 *           Sistema de autenticación basado en JWT (JSON Web Tokens).
 *           
 *           **Funcionamiento:**
 *           1. Usuario hace login con username/password
 *           2. Backend genera JWT con expiración de 1 hora
 *           3. Cliente incluye token en header: `Authorization: Bearer <token>`
 *           4. Middleware `authMiddleware` valida el token en cada request
 *           
 *           **Tokens generados:**
 *           - **Access Token**: Expira en 1 hora, usado para requests
 *           - **Refresh Token**: Expira en 7 días, usado para renovar access token
 *           
 *           **Blacklist:**
 *           - Tokens se agregan a blacklist al hacer logout
 *           - Blacklist previene uso de tokens después de logout
 *           
 *           **Respuestas de error:**
 *           - 401: Token no proporcionado o inválido
 *           - 403: Token válido pero sin permisos suficientes
 *       
 *       permissions:
 *         description: |
 *           Sistema de permisos granulares para control de acceso.
 *           
 *           **Middleware:** `requirePermission(permission)`
 *           
 *           **Funcionamiento:**
 *           1. Usuario se autentica y obtiene sus permisos
 *           2. Cada endpoint protegido requiere permiso(s) específico(s)
 *           3. Middleware valida que usuario tenga el permiso requerido
 *           4. Si no tiene permiso, responde 403 Forbidden
 *           
 *           **Permisos comunes:**
 *           - `CAN_VIEW_DASHBOARD`: Ver dashboard
 *           - `CAN_VIEW_PARKING_CELLS`: Ver celdas
 *           - `CAN_UPDATE_PARKING_CELLS`: Actualizar celdas
 *           - `CAN_BULK_UPDATE_PARKING_CELLS`: Actualización masiva
 *           - `CAN_VIEW_REPORTS`: Ver reportes
 *           - `CAN_EXPORT_REPORTS`: Exportar reportes
 *           - `CAN_VIEW_ANALYTICS`: Ver análisis avanzado
 *           - `CAN_VIEW_RECOMMENDATIONS`: Ver recomendaciones
 *           - `CAN_CONFIGURE_REPORTS`: Configurar alertas/reportes
 *           
 *           **Cache de permisos:**
 *           - Permisos se cachean en memoria (TTL: 5 minutos)
 *           - Mejora performance al no consultar DB en cada request
 *       
 *       deprecation:
 *         description: |
 *           Middleware para marcar endpoints como deprecated.
 *           
 *           **Uso:**
 *           ```javascript
 *           router.get('/old-endpoint',
 *             deprecationMiddleware('/new-endpoint', '3.0.0', 'Use new endpoint'),
 *             handler
 *           );
 *           ```
 *           
 *           **Headers de respuesta:**
 *           - `X-API-Deprecated`: true
 *           - `X-API-Deprecated-Version`: Versión en la que se eliminará
 *           - `X-API-New-Endpoint`: URL del nuevo endpoint
 *           - `X-API-Deprecation-Message`: Mensaje descriptivo
 *           
 *           **Ejemplo de respuesta:**
 *           ```
 *           X-API-Deprecated: true
 *           X-API-Deprecated-Version: 3.0.0
 *           X-API-New-Endpoint: /api/parking
 *           X-API-Deprecation-Message: Dashboard se movió a /api/parking
 *           ```
 */

/**
 * @swagger
 * tags:
 *   - name: Middlewares
 *     description: |
 *       Información sobre los middlewares del sistema.
 *       
 *       Para detalles técnicos, ver la sección x-middlewares en los componentes.
 */

module.exports = {};

