const swaggerJSDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const { reservationSchemas } = require('./reservationsDocs');
const { deviceSchemas } = require('./deviceDocs');
const { reportSchemas } = require('./reportDocs');
const { permissionSchemas } = require('./permissionDocs');
const { roleSchemas } = require('./roleDocs');
const { parkingSchemas } = require('./parkingDocs');
const { userSchemas } = require('./userDocs');
const { authSchemas } = require('./authDocs');
const { alertSchemas } = require('./alertsDocs');
const { analyticsSchemas } = require('./analyticsDocs');
const { healthSchemas } = require('./healthDocs');
const { auditSchemas } = require('./auditDocs');

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Parking API",
      version: "1.0.0",
      description: "API para gestión de usuarios y parqueaderos.\n\nCambios recientes:\n- Migración a MongoDB (Mongoose).\n- Endpoints actualizados de Parking Cells (bulk-status por POST).\n- Seguridad por JWT (bearerAuth).\n- Tiempo real con Socket.IO y fallback por polling.",
    },
    servers: [
      { url: "http://localhost:3000", description: "Servidor local" },

      {
        url: "https://parkiubackend-production.up.railway.app",
        description: "Servidor de producción",
      },
    ],
    components: {
      schemas: {
        // Esquemas globales de modelos para referencia rápida
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            username: { type: 'string' },
            email: { type: 'string', format: 'email' },
            name: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string', enum: ['admin', 'user', 'device'] },
            permissions: { type: 'array', items: { type: 'string' } },
            createdDate: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            error: { type: 'string' }
          }
        },
        // Schemas de Reservations
        ...reservationSchemas,
        // Schemas de Devices
        ...deviceSchemas,
        // Schemas de Reports
        ...reportSchemas,
        // Schemas de Permissions
        ...permissionSchemas,
        // Schemas de Roles
        ...roleSchemas,
        // Schemas de Parking
        ...parkingSchemas,
        // Schemas de Users
        ...userSchemas,
        // Schemas de Auth
        ...authSchemas,
        // Schemas de Alerts
        ...alertSchemas,
        // Schemas de Health
        ...healthSchemas,
        // Schemas de Audit
        ...auditSchemas
      },
      responses: {
        UnauthorizedError: {
          description: 'Token no proporcionado o inválido',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string', example: 'Token no proporcionado' }
                }
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Sin permisos suficientes',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string', example: 'No tienes permisos para realizar esta acción' }
                }
              }
            }
          }
        },
        InternalServerError: {
          description: 'Error interno del servidor',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        }
      },
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/docs/*.js"],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = { swaggerUi, swaggerSpec };
