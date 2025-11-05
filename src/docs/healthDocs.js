/**
 * @swagger
 * tags:
 *   - name: Health
 *     description: Endpoints de health check del sistema
 */

/**
 * SCHEMAS DE HEALTH
 */
const healthSchemas = {
  HealthResponse: {
    type: 'object',
    properties: {
      status: {
        type: 'string',
        enum: ['healthy', 'degraded', 'unhealthy'],
        description: 'Estado general del servicio',
        example: 'healthy'
      },
      timestamp: {
        type: 'string',
        format: 'date-time',
        description: 'Timestamp del health check'
      },
      service: {
        type: 'string',
        description: 'Nombre del servicio',
        example: 'parkiu-backend'
      },
      version: {
        type: 'string',
        description: 'Versión del servicio',
        example: '1.0.0'
      }
    }
  },

  DetailedHealthResponse: {
    type: 'object',
    properties: {
      status: {
        type: 'string',
        enum: ['healthy', 'degraded', 'unhealthy'],
        example: 'healthy'
      },
      timestamp: {
        type: 'string',
        format: 'date-time'
      },
      service: {
        type: 'string',
        example: 'parkiu-backend'
      },
      version: {
        type: 'string',
        example: '1.0.0'
      },
      database: {
        type: 'object',
        properties: {
          connected: { type: 'boolean', example: true },
          status: { type: 'string', enum: ['connected', 'disconnected'], example: 'connected' },
          host: { type: 'string', example: 'localhost' },
          port: { type: 'number', example: 27017 },
          name: { type: 'string', example: 'parkiu' }
        },
        description: 'Estado de la conexión con MongoDB'
      },
      transactions: {
        type: 'object',
        properties: {
          enabled: { type: 'boolean', example: true, description: 'Si las transacciones están disponibles' },
          mode: { type: 'string', enum: ['replica-set', 'standalone'], example: 'replica-set' },
          atomicity: { type: 'string', enum: ['guaranteed', 'not-guaranteed'], example: 'guaranteed' },
          rollback: { type: 'string', enum: ['automatic', 'not-available'], example: 'automatic' },
          fallback: { type: 'string', enum: ['active', 'not-needed'], example: 'not-needed' }
        },
        description: 'Estado del sistema de transacciones'
      },
      websocket: {
        type: 'object',
        properties: {
          changeStreams: {
            type: 'object',
            description: 'Estado de los change streams de MongoDB',
            additionalProperties: {
              type: 'object',
              properties: {
                active: { type: 'boolean' },
                lastEvent: { type: 'string', format: 'date-time' }
              }
            }
          },
          mode: {
            type: 'string',
            enum: ['changeStreams', 'polling'],
            example: 'changeStreams',
            description: 'Modo de actualización en tiempo real'
          }
        },
        description: 'Estado del sistema de WebSocket y actualizaciones en tiempo real'
      }
    }
  }
};

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check básico
 *     description: |
 *       Endpoint público de health check para monitoreo básico.
 *       
 *       **Autenticación:** No requerida (público)
 *       
 *       **Uso:**
 *       - Monitoreo de servicios (Kubernetes, Docker, etc.)
 *       - Load balancers
 *       - Herramientas de monitoring externas
 *       
 *       **Respuesta siempre 200 OK** si el servicio está funcionando.
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: Servicio saludable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthResponse'
 *             example:
 *               status: 'healthy'
 *               timestamp: '2025-11-04T10:30:00.000Z'
 *               service: 'parkiu-backend'
 *               version: '1.0.0'
 */

/**
 * @swagger
 * /api/health/detailed:
 *   get:
 *     summary: Health check detallado
 *     description: |
 *       Health check completo con información de todos los componentes del sistema.
 *       
 *       **Autenticación:** No requerida (público)
 *       
 *       **Incluye:**
 *       - Estado de la base de datos MongoDB
 *       - Soporte de transacciones (replica set vs standalone)
 *       - Estado de WebSocket y Change Streams
 *       - Modo de actualización en tiempo real
 *       
 *       **Uso:**
 *       - Debugging y troubleshooting
 *       - Monitoreo avanzado
 *       - Verificación de configuración en diferentes ambientes
 *       
 *       **Diferencias por ambiente:**
 *       - **Producción (Railway)**: MongoDB con replica set → transacciones + change streams
 *       - **Desarrollo local**: MongoDB standalone → sin transacciones + polling mode
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: Health check detallado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DetailedHealthResponse'
 *             examples:
 *               production:
 *                 summary: Producción (con replica set)
 *                 value:
 *                   status: 'healthy'
 *                   timestamp: '2025-11-04T10:30:00.000Z'
 *                   service: 'parkiu-backend'
 *                   version: '1.0.0'
 *                   database:
 *                     connected: true
 *                     status: 'connected'
 *                     host: 'mongodb.railway.internal'
 *                     port: 27017
 *                     name: 'parkiu'
 *                   transactions:
 *                     enabled: true
 *                     mode: 'replica-set'
 *                     atomicity: 'guaranteed'
 *                     rollback: 'automatic'
 *                     fallback: 'not-needed'
 *                   websocket:
 *                     changeStreams:
 *                       users: { active: true, lastEvent: '2025-11-04T10:29:55.000Z' }
 *                       parkingCells: { active: true, lastEvent: '2025-11-04T10:29:50.000Z' }
 *                       reservations: { active: true, lastEvent: '2025-11-04T10:29:45.000Z' }
 *                     mode: 'changeStreams'
 *               development:
 *                 summary: Desarrollo (standalone)
 *                 value:
 *                   status: 'healthy'
 *                   timestamp: '2025-11-04T10:30:00.000Z'
 *                   service: 'parkiu-backend'
 *                   version: '1.0.0'
 *                   database:
 *                     connected: true
 *                     status: 'connected'
 *                     host: 'localhost'
 *                     port: 27017
 *                     name: 'parkiu'
 *                   transactions:
 *                     enabled: false
 *                     mode: 'standalone'
 *                     atomicity: 'not-guaranteed'
 *                     rollback: 'not-available'
 *                     fallback: 'active'
 *                   websocket:
 *                     changeStreams: {}
 *                     mode: 'polling'
 */

module.exports = { healthSchemas };

