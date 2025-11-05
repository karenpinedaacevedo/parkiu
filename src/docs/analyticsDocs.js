/**
 * Analytics API Documentation
 * 
 * Documentación completa de la API de análisis y métricas del parqueadero.
 * Migrado desde reportDocs para mejor segregación de responsabilidades.
 * 
 * @module docs/analyticsDocs
 */

/**
 * @swagger
 * tags:
 *   - name: Analytics
 *     description: Análisis, métricas y reportes del parqueadero
 */

/**
 * @swagger
 * /api/analytics/kpis:
 *   get:
 *     summary: Obtener KPIs generales del sistema
 *     description: |
 *       Obtiene los indicadores clave de rendimiento (KPIs) del parqueadero.
 *       Reemplaza a GET /api/reports/kpis (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetKPIsHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *       
 *       **Rate Limiting:**
 *       - 100 requests / 15 minutos
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: KPIs obtenidos exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalCells:
 *                   type: number
 *                   example: 100
 *                 availableCells:
 *                   type: number
 *                   example: 45
 *                 occupancyRate:
 *                   type: number
 *                   example: 55.0
 *                 totalReservations:
 *                   type: number
 *                   example: 120
 *                 activeUsers:
 *                   type: number
 *                   example: 85
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequestsError'
 */

/**
 * @swagger
 * /api/analytics/realtime:
 *   get:
 *     summary: Obtener métricas en tiempo real
 *     description: |
 *       Obtiene métricas actualizadas del parqueadero en tiempo real.
 *       Reemplaza a GET /api/reports/tiempo-real (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetRealtimeMetricsHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Métricas en tiempo real obtenidas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 occupancy:
 *                   type: number
 *                 trend:
 *                   type: string
 *                   enum: [up, down, stable]
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/analytics/available-date-range:
 *   get:
 *     summary: Obtener rango de fechas disponibles
 *     description: |
 *       Obtiene el rango de fechas para el cual hay datos históricos disponibles.
 *       Útil para configurar filtros de fecha en el frontend.
 *       
 *       **CQRS:**
 *       - Handler: GetAvailableDateRangeHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Rango de fechas obtenido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 minDate:
 *                   type: string
 *                   format: date
 *                   example: "2023-01-01"
 *                 maxDate:
 *                   type: string
 *                   format: date
 *                   example: "2025-11-02"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/analytics/occupancy/hourly:
 *   get:
 *     summary: Obtener análisis de ocupación por hora
 *     description: |
 *       Obtiene análisis de ocupación del parqueadero por hora.
 *       Reemplaza a GET /api/reports/ocupacion/hora (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetOccupancyByHourHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *       - startDate debe ser ISO8601 (opcional)
 *       - endDate debe ser ISO8601 (opcional)
 *       
 *       **Rate Limiting:**
 *       - 100 requests / 15 minutos
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio (ISO8601)
 *         example: "2025-11-01T00:00:00Z"
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin (ISO8601)
 *         example: "2025-11-02T23:59:59Z"
 *     responses:
 *       200:
 *         description: Análisis por hora obtenido
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   hour:
 *                     type: number
 *                     example: 14
 *                   occupancyRate:
 *                     type: number
 *                     example: 75.5
 *                   totalCells:
 *                     type: number
 *                     example: 100
 *                   occupiedCells:
 *                     type: number
 *                     example: 75
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *             examples:
 *               invalidDate:
 *                 value:
 *                   errors:
 *                     - msg: "startDate debe ser una fecha válida en formato ISO8601"
 *                       param: "startDate"
 *                       location: "query"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequestsError'
 */

/**
 * @swagger
 * /api/analytics/occupancy/daily:
 *   get:
 *     summary: Obtener análisis de ocupación por día
 *     description: |
 *       Obtiene análisis de ocupación del parqueadero por día.
 *       Utiliza datos históricos precalculados para mejor performance.
 *       Reemplaza a GET /api/reports/ocupacion/dia (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetOccupancyByDayHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *       - startDate debe ser ISO8601 (opcional)
 *       - endDate debe ser ISO8601 (opcional)
 *       
 *       **Optimización:**
 *       - Usa DailyStats precalculados para fechas pasadas
 *       - Calcula en tiempo real solo para HOY
 *       
 *       **Rate Limiting:**
 *       - 100 requests / 15 minutos
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio (ISO8601)
 *         example: "2025-10-01T00:00:00Z"
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin (ISO8601)
 *         example: "2025-11-02T23:59:59Z"
 *     responses:
 *       200:
 *         description: Análisis por día obtenido
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   date:
 *                     type: string
 *                     format: date
 *                     example: "2025-11-01"
 *                   occupancyRate:
 *                     type: number
 *                     example: 68.5
 *                   totalReservations:
 *                     type: number
 *                     example: 45
 *                   peakHour:
 *                     type: number
 *                     example: 14
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequestsError'
 */

/**
 * @swagger
 * /api/analytics/advanced:
 *   get:
 *     summary: Obtener análisis avanzado
 *     description: |
 *       Obtiene análisis avanzado del parqueadero con métricas detalladas.
 *       Reemplaza a GET /api/reports/analisis-avanzado (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetAdvancedAnalysisHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_ANALYTICS
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Análisis avanzado obtenido
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/analytics/users/behavior:
 *   get:
 *     summary: Obtener análisis de comportamiento de usuarios
 *     description: |
 *       Obtiene análisis de patrones de comportamiento de usuarios.
 *       Reemplaza a GET /api/reports/usuarios/comportamiento (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetUserBehaviorHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Análisis de comportamiento obtenido
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/analytics/comparison:
 *   get:
 *     summary: Comparar métricas entre períodos
 *     description: |
 *       Compara métricas del parqueadero entre diferentes períodos de tiempo.
 *       Reemplaza a GET /api/reports/comparacion (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetPeriodComparisonHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Comparación obtenida
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/analytics/system-status:
 *   get:
 *     summary: Obtener estado general del sistema
 *     description: |
 *       Obtiene el estado general del sistema y sus componentes.
 *       Reemplaza a GET /api/reports/system-status (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetSystemStatusHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estado del sistema obtenido
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/analytics/reservations:
 *   get:
 *     summary: Obtener reportes de reservas
 *     description: |
 *       Obtiene reportes detallados de reservas del parqueadero.
 *       Reemplaza a GET /api/reports/reservas (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetReservationReportsHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reportes de reservas obtenidos
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/analytics/reservations/efficiency:
 *   get:
 *     summary: Obtener métricas de eficiencia de reservas
 *     description: |
 *       Obtiene métricas de eficiencia del sistema de reservas.
 *       Reemplaza a GET /api/reports/reservas/eficiencia (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetReservationEfficiencyHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Métricas de eficiencia obtenidas
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/analytics/export:
 *   post:
 *     summary: Exportar datos en diferentes formatos
 *     description: |
 *       Exporta datos del parqueadero en formatos CSV, Excel o PDF.
 *       Reemplaza a POST /api/reports/exportar (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: ExportDataHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_EXPORT_REPORTS
 *       - reportType es obligatorio (string)
 *       - format debe ser: csv, json o pdf
 *       - filters opcional (objeto)
 *       
 *       **Rate Limiting:**
 *       - 100 requests / 15 minutos
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reportType
 *               - format
 *             properties:
 *               reportType:
 *                 type: string
 *                 description: Tipo de reporte a exportar
 *                 example: "occupancy"
 *               format:
 *                 type: string
 *                 enum: [csv, json, pdf]
 *                 description: Formato de exportación
 *                 example: "csv"
 *               filters:
 *                 type: object
 *                 description: Filtros opcionales
 *                 properties:
 *                   startDate:
 *                     type: string
 *                     format: date
 *                   endDate:
 *                     type: string
 *                     format: date
 *           examples:
 *             exportOccupancyCSV:
 *               value:
 *                 reportType: "occupancy"
 *                 format: "csv"
 *                 filters:
 *                   startDate: "2025-10-01"
 *                   endDate: "2025-11-02"
 *             exportReservationsPDF:
 *               value:
 *                 reportType: "reservations"
 *                 format: "pdf"
 *     responses:
 *       200:
 *         description: Exportación iniciada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Exportación iniciada"
 *                 exportId:
 *                   type: string
 *                   example: "507f1f77bcf86cd799439011"
 *                 downloadUrl:
 *                   type: string
 *                   example: "/api/analytics/export/507f1f77bcf86cd799439011"
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *             examples:
 *               missingReportType:
 *                 value:
 *                   errors:
 *                     - msg: "reportType es obligatorio"
 *                       param: "reportType"
 *                       location: "body"
 *               invalidFormat:
 *                 value:
 *                   errors:
 *                     - msg: "Formato de exportación inválido. Debe ser csv, json o pdf"
 *                       param: "format"
 *                       location: "body"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequestsError'
 */

/**
 * @swagger
 * /api/analytics/export/{id}:
 *   get:
 *     summary: Descargar un reporte exportado
 *     description: |
 *       Descarga un reporte que fue previamente exportado.
 *       Reemplaza a GET /api/reports/descargar/:id (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: ExportDataHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_EXPORT_REPORTS
 *       - ID debe ser un string válido
 *       
 *       **Rate Limiting:**
 *       - 100 requests / 15 minutos
 *     tags:
 *       - Analytics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del reporte exportado
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Archivo descargado exitosamente
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: ID inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         description: Reporte no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequestsError'
 */

const analyticsSchemas = {
  // Los schemas de analytics están definidos en reportSchemas
  // Este módulo reutiliza los mismos schemas que /reports
};

module.exports = { analyticsSchemas };

