/**
 * Archivo de respaldo para swagger en caso de que el directorio docs no se copie correctamente
 */
const swaggerUi = require('swagger-ui-express');

// Especificación mínima de Swagger para que la aplicación pueda iniciar
const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Parkiu API',
    version: '1.0.0',
    description: 'API para gestión de estacionamientos'
  },
  paths: {
    '/api/health': {
      get: {
        summary: 'Health check',
        responses: {
          '200': {
            description: 'OK'
          }
        }
      }
    }
  }
};

module.exports = { swaggerUi, swaggerSpec };
