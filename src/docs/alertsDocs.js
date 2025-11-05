/**
 * Alerts API Documentation
 * 
 * Documentación completa de la API de alertas, predicciones y recomendaciones.
 * Migrado desde reportDocs para mejor segregación de responsabilidades.
 * 
 * @module docs/alertsDocs
 */

/**
 * @swagger
 * tags:
 *   - name: Alerts
 *     description: Alertas, predicciones, recomendaciones y configuración del sistema
 */

/**
 * @swagger
 * /api/alerts:
 *   get:
 *     summary: Obtener todas las alertas del sistema
 *     description: |
 *       Obtiene todas las alertas generadas por el sistema de monitoreo.
 *       Reemplaza a GET /api/reports/alertas (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetAlertsHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *       
 *       **Rate Limiting:**
 *       - 100 requests / 15 minutos
 *     tags:
 *       - Alerts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Alertas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Alert'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequestsError'
 */

/**
 * @swagger
 * /api/alerts/{id}/resolve:
 *   put:
 *     summary: Marcar una alerta como resuelta
 *     description: |
 *       Marca una alerta específica como resuelta y registra quién la resolvió.
 *       Reemplaza a PUT /api/reports/alertas/:id/resolver (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: MarkAlertAsResolvedHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *       - ID debe ser un string válido
 *       - resolvedBy es obligatorio (string)
 *       
 *       **Auditoría:**
 *       Se registra acción: ALERT_RESOLVED
 *       
 *       **Rate Limiting:**
 *       - 100 requests / 15 minutos
 *     tags:
 *       - Alerts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la alerta
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resolvedBy
 *             properties:
 *               resolvedBy:
 *                 type: string
 *                 description: ID del usuario que resuelve la alerta
 *                 example: "507f1f77bcf86cd799439011"
 *               notes:
 *                 type: string
 *                 description: Notas adicionales sobre la resolución
 *                 example: "Se reinició el sistema y la alerta se resolvió"
 *           examples:
 *             resolveAlert:
 *               value:
 *                 resolvedBy: "507f1f77bcf86cd799439011"
 *                 notes: "Problema solucionado manualmente"
 *     responses:
 *       200:
 *         description: Alerta marcada como resuelta
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Alerta resuelta exitosamente"
 *                 alert:
 *                   $ref: '#/components/schemas/Alert'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *             examples:
 *               missingResolvedBy:
 *                 value:
 *                   errors:
 *                     - msg: "resolvedBy es obligatorio"
 *                       param: "resolvedBy"
 *                       location: "body"
 *               invalidId:
 *                 value:
 *                   errors:
 *                     - msg: "El ID de la alerta debe ser un string válido"
 *                       param: "id"
 *                       location: "params"
 *       404:
 *         description: Alerta no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequestsError'
 */

/**
 * @swagger
 * /api/alerts/predictions:
 *   get:
 *     summary: Obtener predicciones de ocupación y demanda
 *     description: |
 *       Obtiene predicciones basadas en modelos ARIMA del comportamiento del parqueadero.
 *       Reemplaza a GET /api/reports/predicciones (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetPredictionsHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_ANALYTICS
 *       
 *       **Modelo:**
 *       - ARIMA para predicción de series temporales
 *       - Datos históricos de DailyStats
 *     tags:
 *       - Alerts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Predicciones obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 predictions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                       predictedOccupancy:
 *                         type: number
 *                       confidence:
 *                         type: number
 *                 model:
 *                   type: string
 *                   example: "ARIMA"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/alerts/recommendations:
 *   get:
 *     summary: Obtener recomendaciones para optimización
 *     description: |
 *       Obtiene recomendaciones inteligentes basadas en reglas configurables.
 *       Reemplaza a GET /api/reports/recomendaciones (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetRecommendationsHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_RECOMMENDATIONS
 *       
 *       **Sistema de Reglas:**
 *       - Reglas configurables en RecommendationRules
 *       - Evaluación basada en datos históricos
 *       - Priorización automática
 *     tags:
 *       - Alerts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recomendaciones obtenidas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Recommendation'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */

/**
 * @swagger
 * /api/alerts/configuration:
 *   get:
 *     summary: Obtener configuración de alertas y reportes
 *     description: |
 *       Obtiene la configuración actual del sistema de alertas y reportes.
 *       Reemplaza a GET /api/reports/configuracion (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: GetReportConfigurationHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_VIEW_REPORTS
 *     tags:
 *       - Alerts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Configuración obtenida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReportConfiguration'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 * 
 *   put:
 *     summary: Actualizar configuración de alertas y reportes
 *     description: |
 *       Actualiza la configuración del sistema de alertas y reportes.
 *       Reemplaza a PUT /api/reports/configuracion (deprecated).
 *       
 *       **CQRS:**
 *       - Handler: UpdateReportConfigurationHandler
 *       
 *       **Validaciones:**
 *       - Token JWT válido
 *       - Permiso: CAN_CONFIGURE_REPORTS
 *       - emailRecipients debe ser un array de emails válidos (opcional)
 *       - alertThresholds debe ser un objeto (opcional)
 *       
 *       **Auditoría:**
 *       Se registra acción: REPORT_CONFIG_UPDATE
 *       
 *       **Rate Limiting:**
 *       - 100 requests / 15 minutos
 *     tags:
 *       - Alerts
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               emailRecipients:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: email
 *                 description: Lista de emails para notificaciones
 *                 example: ["admin@parkiu.com", "manager@parkiu.com"]
 *               alertThresholds:
 *                 type: object
 *                 description: Umbrales para generar alertas
 *                 properties:
 *                   highOccupancy:
 *                     type: number
 *                     example: 90
 *                   lowOccupancy:
 *                     type: number
 *                     example: 20
 *               enableNotifications:
 *                 type: boolean
 *                 description: Habilitar/deshabilitar notificaciones
 *                 example: true
 *               reportFrequency:
 *                 type: string
 *                 enum: [daily, weekly, monthly]
 *                 description: Frecuencia de reportes automáticos
 *                 example: "daily"
 *           examples:
 *             updateConfig:
 *               value:
 *                 emailRecipients: ["admin@parkiu.com"]
 *                 alertThresholds:
 *                   highOccupancy: 95
 *                   lowOccupancy: 15
 *                 enableNotifications: true
 *                 reportFrequency: "weekly"
 *     responses:
 *       200:
 *         description: Configuración actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Configuración actualizada exitosamente"
 *                 configuration:
 *                   $ref: '#/components/schemas/ReportConfiguration'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *             examples:
 *               invalidEmail:
 *                 value:
 *                   errors:
 *                     - msg: "Cada email debe ser válido"
 *                       param: "emailRecipients[0]"
 *                       location: "body"
 *               invalidThresholds:
 *                 value:
 *                   errors:
 *                     - msg: "alertThresholds debe ser un objeto"
 *                       param: "alertThresholds"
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
 * components:
 *   schemas:
 *     Alert:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *         type:
 *           type: string
 *           enum: [critical, warning, info]
 *           example: "warning"
 *         message:
 *           type: string
 *           example: "Ocupación alta detectada"
 *         severity:
 *           type: string
 *           enum: [high, medium, low]
 *           example: "medium"
 *         isResolved:
 *           type: boolean
 *           example: false
 *         resolvedBy:
 *           type: string
 *           nullable: true
 *         resolvedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 * 
 *     Recommendation:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         type:
 *           type: string
 *           enum: [optimization, alert, info]
 *         priority:
 *           type: string
 *           enum: [high, medium, low]
 *         title:
 *           type: string
 *         message:
 *           type: string
 *         action:
 *           type: string
 *         data:
 *           type: object
 * 
 *     ReportConfiguration:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         emailRecipients:
 *           type: array
 *           items:
 *             type: string
 *             format: email
 *         alertThresholds:
 *           type: object
 *           properties:
 *             highOccupancy:
 *               type: number
 *             lowOccupancy:
 *               type: number
 *         enableNotifications:
 *           type: boolean
 *         reportFrequency:
 *           type: string
 *           enum: [daily, weekly, monthly]
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

const alertSchemas = {
  Alert: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
      type: { type: 'string', enum: ['critical', 'warning', 'info'], example: 'warning' },
      message: { type: 'string', example: 'Ocupación alta detectada' },
      severity: { type: 'string', enum: ['high', 'medium', 'low'], example: 'medium' },
      isResolved: { type: 'boolean', example: false },
      createdAt: { type: 'string', format: 'date-time' },
      resolvedAt: { type: 'string', format: 'date-time', nullable: true }
    }
  },
  Prediction: {
    type: 'object',
    properties: {
      timestamp: { type: 'string', format: 'date-time' },
      predictedOccupancy: { type: 'number', minimum: 0, maximum: 100 },
      confidence: { type: 'number', minimum: 0, maximum: 1 },
      factors: {
        type: 'array',
        items: { type: 'string' }
      }
    }
  },
  Recommendation: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      type: { type: 'string', enum: ['optimization', 'maintenance', 'pricing'] },
      priority: { type: 'string', enum: ['high', 'medium', 'low'] },
      title: { type: 'string' },
      description: { type: 'string' },
      expectedImpact: { type: 'string' }
    }
  },
  ReportConfiguration: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      emailRecipients: {
        type: 'array',
        items: { type: 'string', format: 'email' }
      },
      alertThresholds: {
        type: 'object',
        properties: {
          highOccupancy: { type: 'number' },
          lowOccupancy: { type: 'number' }
        }
      },
      enableNotifications: { type: 'boolean' },
      reportFrequency: { type: 'string', enum: ['daily', 'weekly', 'monthly'] },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  }
};

module.exports = { alertSchemas };

