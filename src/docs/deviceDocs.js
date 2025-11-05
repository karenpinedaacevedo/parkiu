/**
 * @swagger
 * tags:
 *   - name: Devices (Public)
 *     description: Endpoints para dispositivos IoT (requieren autenticación de dispositivo)
 *   - name: Devices (Admin)
 *     description: Endpoints administrativos para gestión de dispositivos IoT
 */

/**
 * SCHEMAS DE DISPOSITIVOS
 */
const deviceSchemas = {
  Device: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'ID único del dispositivo',
        example: '507f1f77bcf86cd799439011'
      },
      deviceId: {
        type: 'string',
        description: 'Identificador único del dispositivo (UUID)',
        example: 'device-cam-001'
      },
      name: {
        type: 'string',
        description: 'Nombre descriptivo del dispositivo',
        example: 'Cámara Entrada Principal'
      },
      type: {
        type: 'string',
        enum: ['camera', 'sensor', 'gate', 'controller'],
        description: 'Tipo de dispositivo IoT',
        example: 'camera'
      },
      status: {
        type: 'string',
        enum: ['online', 'offline', 'error', 'maintenance'],
        description: 'Estado actual del dispositivo',
        example: 'online'
      },
      isActive: {
        type: 'boolean',
        description: 'Si el dispositivo está activo',
        example: true
      },
      location: {
        type: 'object',
        properties: {
          zone: { type: 'string', example: 'Entrada' },
          coordinates: {
            type: 'object',
            properties: {
              x: { type: 'number', example: 10 },
              y: { type: 'number', example: 5 }
            }
          }
        }
      },
      assignedCells: {
        type: 'array',
        items: { type: 'string' },
        description: 'IDs de celdas asignadas al dispositivo',
        example: ['1', '2', '3']
      },
      configuration: {
        type: 'object',
        properties: {
          camera: {
            type: 'object',
            properties: {
              resolution: { type: 'string', example: '1920x1080' },
              fps: { type: 'number', example: 30 },
              devicePath: { type: 'string', example: '/dev/video0' }
            }
          },
          detection: {
            type: 'object',
            properties: {
              enabled: { type: 'boolean', example: true },
              confidence: { type: 'number', example: 0.7 },
              interval: { type: 'number', example: 5000 }
            }
          }
        }
      },
      health: {
        type: 'object',
        properties: {
          lastHeartbeat: { type: 'string', format: 'date-time' },
          uptime: { type: 'number', description: 'Tiempo activo en segundos' },
          errorCount: { type: 'number', description: 'Cantidad de errores registrados' }
        }
      },
      createdBy: { type: 'string', example: 'user-id' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },

  RegisterDeviceRequest: {
    type: 'object',
    required: ['deviceId', 'name', 'type'],
    properties: {
      deviceId: {
        type: 'string',
        description: 'Identificador único del dispositivo',
        example: 'device-cam-001'
      },
      name: {
        type: 'string',
        description: 'Nombre descriptivo',
        example: 'Cámara Entrada Principal'
      },
      type: {
        type: 'string',
        enum: ['camera', 'sensor', 'gate', 'controller'],
        example: 'camera'
      },
      location: {
        type: 'object',
        properties: {
          zone: { type: 'string', example: 'Entrada' },
          coordinates: {
            type: 'object',
            properties: {
              x: { type: 'number', example: 10 },
              y: { type: 'number', example: 5 }
            }
          }
        }
      },
      configuration: {
        type: 'object',
        description: 'Configuración inicial del dispositivo'
      }
    }
  },

  UpdateDeviceRequest: {
    type: 'object',
    properties: {
      name: { type: 'string', example: 'Cámara Entrada Principal' },
      location: {
        type: 'object',
        properties: {
          zone: { type: 'string' },
          coordinates: {
            type: 'object',
            properties: {
              x: { type: 'number' },
              y: { type: 'number' }
            }
          }
        }
      },
      assignedCells: {
        type: 'array',
        items: { type: 'string' },
        description: 'IDs de celdas a asignar'
      }
    }
  },

  DeviceConfiguration: {
    type: 'object',
    properties: {
      camera: {
        type: 'object',
        properties: {
          resolution: { type: 'string', example: '1920x1080' },
          fps: { type: 'number', example: 30 },
          devicePath: { type: 'string', example: '/dev/video0' },
          quality: { type: 'number', example: 85 }
        }
      },
      detection: {
        type: 'object',
        properties: {
          enabled: { type: 'boolean', example: true },
          confidence: { type: 'number', minimum: 0, maximum: 1, example: 0.7 },
          interval: { type: 'number', description: 'Intervalo en ms', example: 5000 },
          model: { type: 'string', example: 'yolov8n' }
        }
      },
      heartbeat: {
        type: 'object',
        properties: {
          interval: { type: 'number', description: 'Intervalo en ms', example: 30000 }
        }
      }
    }
  },

  DeviceHealth: {
    type: 'object',
    properties: {
      status: { type: 'string', enum: ['healthy', 'warning', 'critical', 'offline'] },
      lastHeartbeat: { type: 'string', format: 'date-time' },
      uptime: { type: 'number', description: 'Tiempo activo en segundos' },
      errorCount: { type: 'number' },
      lastError: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          message: { type: 'string' },
          timestamp: { type: 'string', format: 'date-time' }
        }
      },
      metrics: {
        type: 'object',
        properties: {
          cpuUsage: { type: 'number', example: 45.2 },
          memoryUsage: { type: 'number', example: 62.5 },
          temperature: { type: 'number', example: 55 }
        }
      }
    }
  },

  DeviceStatistics: {
    type: 'object',
    properties: {
      total: { type: 'number', example: 10 },
      byStatus: {
        type: 'object',
        properties: {
          online: { type: 'number', example: 8 },
          offline: { type: 'number', example: 1 },
          error: { type: 'number', example: 1 },
          maintenance: { type: 'number', example: 0 }
        }
      },
      byType: {
        type: 'object',
        properties: {
          camera: { type: 'number', example: 6 },
          sensor: { type: 'number', example: 3 },
          gate: { type: 'number', example: 1 }
        }
      },
      coverage: {
        type: 'object',
        properties: {
          totalCells: { type: 'number', example: 100 },
          coveredCells: { type: 'number', example: 85 },
          coveragePercentage: { type: 'number', example: 85.0 }
        }
      }
    }
  },

  DetectionResult: {
    type: 'object',
    required: ['cellId', 'occupied', 'timestamp'],
    properties: {
      cellId: {
        type: 'string',
        description: 'ID de la celda detectada',
        example: '42'
      },
      occupied: {
        type: 'boolean',
        description: 'Si la celda está ocupada',
        example: true
      },
      confidence: {
        type: 'number',
        minimum: 0,
        maximum: 1,
        description: 'Confianza de la detección',
        example: 0.95
      },
      timestamp: {
        type: 'string',
        format: 'date-time',
        description: 'Marca de tiempo de la detección'
      },
      vehicleType: {
        type: 'string',
        enum: ['car', 'motorcycle', 'truck', 'unknown'],
        example: 'car'
      }
    }
  },

  HeartbeatRequest: {
    type: 'object',
    required: ['timestamp'],
    properties: {
      timestamp: {
        type: 'string',
        format: 'date-time'
      },
      metrics: {
        type: 'object',
        properties: {
          cpuUsage: { type: 'number', example: 45.2 },
          memoryUsage: { type: 'number', example: 62.5 },
          temperature: { type: 'number', example: 55 }
        }
      }
    }
  },

  DeviceError: {
    type: 'object',
    required: ['code', 'message'],
    properties: {
      code: {
        type: 'string',
        description: 'Código de error',
        example: 'CAMERA_CONNECTION_FAILED'
      },
      message: {
        type: 'string',
        description: 'Mensaje de error',
        example: 'No se pudo conectar con la cámara'
      },
      severity: {
        type: 'string',
        enum: ['low', 'medium', 'high', 'critical'],
        example: 'high'
      },
      timestamp: {
        type: 'string',
        format: 'date-time'
      },
      details: {
        type: 'object',
        description: 'Detalles adicionales del error'
      }
    }
  }
};

/**
 * @swagger
 * /api/device/me:
 *   get:
 *     summary: Obtener información del dispositivo actual
 *     description: |
 *       Endpoint para que un dispositivo obtenga su propia información.
 *       
 *       **Autenticación:**
 *       - Requiere token JWT de dispositivo
 *       - El token se genera al registrar el dispositivo
 *       
 *       **CQRS:**
 *       - Query: GetMyInfoQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Public)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información del dispositivo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Device'
 *       401:
 *         description: Token de dispositivo inválido
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/device/me/configuration:
 *   get:
 *     summary: Obtener configuración del dispositivo actual
 *     description: |
 *       Endpoint para que un dispositivo obtenga su configuración actual.
 *       
 *       **Permisos del dispositivo:**
 *       - read_config
 *       
 *       **CQRS:**
 *       - Query: GetMyConfigurationQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Public)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Configuración del dispositivo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/DeviceConfiguration'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         description: Dispositivo sin permiso read_config
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/device/me/heartbeat:
 *   post:
 *     summary: Enviar heartbeat del dispositivo
 *     description: |
 *       Endpoint para que el dispositivo envíe señales de vida periódicas.
 *       
 *       **Permisos del dispositivo:**
 *       - heartbeat
 *       
 *       **Funcionalidad:**
 *       - Actualiza lastHeartbeat del dispositivo
 *       - Actualiza métricas de salud (CPU, memoria, temperatura)
 *       - Marca el dispositivo como 'online'
 *       
 *       **CQRS:**
 *       - Command: RecordHeartbeatCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Public)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HeartbeatRequest'
 *     responses:
 *       200:
 *         description: Heartbeat registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Heartbeat registrado' }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/device/me/detections:
 *   post:
 *     summary: Enviar resultados de detección
 *     description: |
 *       Endpoint para que el dispositivo envíe resultados de detección de vehículos.
 *       
 *       **Permisos del dispositivo:**
 *       - write_detections
 *       
 *       **Funcionalidad:**
 *       - Procesa detecciones de ocupación
 *       - Actualiza estado de celdas en tiempo real
 *       - Emite eventos WebSocket para frontend
 *       - Registra histórico de detecciones
 *       
 *       **CQRS:**
 *       - Command: ProcessDetectionResultsCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Public)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ['detections']
 *             properties:
 *               detections:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/DetectionResult'
 *           examples:
 *             singleDetection:
 *               summary: Una detección
 *               value:
 *                 detections:
 *                   - cellId: "42"
 *                     occupied: true
 *                     confidence: 0.95
 *                     timestamp: "2025-11-04T10:30:00Z"
 *                     vehicleType: "car"
 *             multipleDetections:
 *               summary: Múltiples detecciones
 *               value:
 *                 detections:
 *                   - cellId: "42"
 *                     occupied: true
 *                     confidence: 0.95
 *                     timestamp: "2025-11-04T10:30:00Z"
 *                   - cellId: "43"
 *                     occupied: false
 *                     confidence: 0.88
 *                     timestamp: "2025-11-04T10:30:00Z"
 *     responses:
 *       200:
 *         description: Detecciones procesadas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Detecciones procesadas' }
 *                 processed: { type: 'number', example: 2 }
 *       400:
 *         description: Formato de detecciones inválido
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/register:
 *   post:
 *     summary: Registrar nuevo dispositivo
 *     description: |
 *       Registra un nuevo dispositivo IoT en el sistema y genera su token JWT.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **Funcionalidad:**
 *       - Crea registro del dispositivo
 *       - Genera token JWT único
 *       - Inicializa configuración por defecto
 *       - Emite evento de dispositivo creado (WebSocket)
 *       
 *       **CQRS:**
 *       - Command: RegisterDeviceCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterDeviceRequest'
 *           examples:
 *             camera:
 *               summary: Registrar cámara
 *               value:
 *                 deviceId: "device-cam-001"
 *                 name: "Cámara Entrada Principal"
 *                 type: "camera"
 *                 location:
 *                   zone: "Entrada"
 *                   coordinates: { x: 10, y: 5 }
 *                 configuration:
 *                   camera:
 *                     resolution: "1920x1080"
 *                     fps: 30
 *                     devicePath: "/dev/video0"
 *                   detection:
 *                     enabled: true
 *                     confidence: 0.7
 *                     interval: 5000
 *     responses:
 *       201:
 *         description: Dispositivo registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 message: { type: 'string', example: 'Dispositivo registrado' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     device:
 *                       $ref: '#/components/schemas/Device'
 *                     token:
 *                       type: string
 *                       description: Token JWT del dispositivo
 *                       example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       400:
 *         description: Datos inválidos o dispositivo ya existe
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices:
 *   get:
 *     summary: Obtener todos los dispositivos
 *     description: |
 *       Obtiene lista de dispositivos con filtros y paginación.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **Filtros disponibles:**
 *       - type: Filtrar por tipo de dispositivo
 *       - status: Filtrar por estado
 *       - zone: Filtrar por zona
 *       - isActive: Filtrar por activos/inactivos
 *       
 *       **CQRS:**
 *       - Query: GetAllDevicesQuery / GetDevicesWithPaginationQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Elementos por página
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [camera, sensor, gate, controller]
 *         description: Filtrar por tipo
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [online, offline, error, maintenance]
 *         description: Filtrar por estado
 *       - in: query
 *         name: zone
 *         schema:
 *           type: string
 *         description: Filtrar por zona
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por activos
 *     responses:
 *       200:
 *         description: Lista de dispositivos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Device'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page: { type: 'number', example: 1 }
 *                     limit: { type: 'number', example: 10 }
 *                     total: { type: 'number', example: 25 }
 *                     totalPages: { type: 'number', example: 3 }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/search:
 *   get:
 *     summary: Buscar dispositivos
 *     description: |
 *       Busca dispositivos por nombre, deviceId o zona.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **CQRS:**
 *       - Query: SearchDevicesQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Término de búsqueda
 *         example: "cámara entrada"
 *     responses:
 *       200:
 *         description: Resultados de búsqueda
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Device'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/stats/overview:
 *   get:
 *     summary: Obtener estadísticas de dispositivos
 *     description: |
 *       Obtiene estadísticas generales de todos los dispositivos.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **Incluye:**
 *       - Total de dispositivos
 *       - Distribución por estado (online/offline/error)
 *       - Distribución por tipo (camera/sensor/gate)
 *       - Cobertura de celdas
 *       
 *       **CQRS:**
 *       - Query: GetStatisticsQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas de dispositivos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/DeviceStatistics'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/coverage/cells:
 *   get:
 *     summary: Obtener cobertura de celdas
 *     description: |
 *       Obtiene información sobre qué celdas están cubiertas por dispositivos.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **CQRS:**
 *       - Query: GetCellsCoverageQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cobertura de celdas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalCells: { type: 'number', example: 100 }
 *                     coveredCells: { type: 'number', example: 85 }
 *                     coveragePercentage: { type: 'number', example: 85.0 }
 *                     cellsWithoutDevice: { type: 'array', items: { type: 'string' } }
 *                     cellsWithMultipleDevices: { type: 'array', items: { type: 'string' } }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/transit/status:
 *   get:
 *     summary: Obtener estado de tránsito
 *     description: |
 *       Obtiene información sobre el tránsito actual en el parqueadero.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **CQRS:**
 *       - Query: GetTransitStatusQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estado de tránsito
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     vehiclesInTransit: { type: 'number' }
 *                     entrances: { type: 'number' }
 *                     exits: { type: 'number' }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}:
 *   get:
 *     summary: Obtener dispositivo por ID
 *     description: |
 *       Obtiene información detallada de un dispositivo específico.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **CQRS:**
 *       - Query: GetDeviceByIdQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del dispositivo
 *     responses:
 *       200:
 *         description: Información del dispositivo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/Device'
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   put:
 *     summary: Actualizar dispositivo
 *     description: |
 *       Actualiza información básica de un dispositivo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: UpdateDeviceCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateDeviceRequest'
 *     responses:
 *       200:
 *         description: Dispositivo actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 data:
 *                   $ref: '#/components/schemas/Device'
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   delete:
 *     summary: Eliminar dispositivo
 *     description: |
 *       Elimina un dispositivo del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: DeleteDeviceCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dispositivo eliminado
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/configuration:
 *   get:
 *     summary: Obtener configuración del dispositivo
 *     description: |
 *       Obtiene la configuración completa de un dispositivo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **CQRS:**
 *       - Query: GetDeviceConfigurationQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Configuración del dispositivo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/DeviceConfiguration'
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   put:
 *     summary: Actualizar configuración del dispositivo
 *     description: |
 *       Actualiza la configuración de un dispositivo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: UpdateConfigurationCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DeviceConfiguration'
 *     responses:
 *       200:
 *         description: Configuración actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 data:
 *                   $ref: '#/components/schemas/DeviceConfiguration'
 *       400:
 *         description: Configuración inválida
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/health:
 *   get:
 *     summary: Obtener salud del dispositivo
 *     description: |
 *       Obtiene el estado de salud y métricas de un dispositivo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **Incluye:**
 *       - Estado de salud (healthy/warning/critical/offline)
 *       - Último heartbeat
 *       - Uptime
 *       - Errores recientes
 *       - Métricas de sistema (CPU, memoria, temperatura)
 *       
 *       **CQRS:**
 *       - Query: GetDeviceHealthQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Salud del dispositivo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/DeviceHealth'
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/coverage:
 *   get:
 *     summary: Obtener cobertura de detección del dispositivo
 *     description: |
 *       Obtiene información sobre qué celdas puede detectar este dispositivo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_DEVICES
 *       
 *       **CQRS:**
 *       - Query: GetDeviceDetectionCoverageQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cobertura del dispositivo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     deviceId: { type: 'string' }
 *                     assignedCells: { type: 'array', items: { type: 'string' } }
 *                     totalCells: { type: 'number' }
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/test-camera:
 *   get:
 *     summary: Testear conexión de cámara
 *     description: |
 *       Prueba la conexión con la cámara del dispositivo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **Funcionalidad:**
 *       - Verifica conectividad con la cámara
 *       - Intenta capturar un frame de prueba
 *       - Devuelve diagnóstico de la conexión
 *       
 *       **CQRS:**
 *       - Query: TestCameraConnectionQuery
 *       - Handler: DeviceQueryHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Resultado del test
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     connected: { type: 'boolean' }
 *                     message: { type: 'string' }
 *                     details:
 *                       type: object
 *                       properties:
 *                         resolution: { type: 'string' }
 *                         fps: { type: 'number' }
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/status:
 *   put:
 *     summary: Actualizar estado del dispositivo
 *     description: |
 *       Actualiza el estado de un dispositivo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **Estados válidos:**
 *       - online: Dispositivo en línea
 *       - offline: Dispositivo fuera de línea
 *       - error: Dispositivo con error
 *       - maintenance: Dispositivo en mantenimiento
 *       
 *       **CQRS:**
 *       - Command: UpdateStatusCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ['status']
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [online, offline, error, maintenance]
 *                 example: 'online'
 *     responses:
 *       200:
 *         description: Estado actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 message: { type: 'string' }
 *       400:
 *         description: Estado inválido
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/activate:
 *   put:
 *     summary: Activar dispositivo
 *     description: |
 *       Activa un dispositivo previamente desactivado.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: ActivateDeviceCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dispositivo activado
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/deactivate:
 *   put:
 *     summary: Desactivar dispositivo
 *     description: |
 *       Desactiva un dispositivo sin eliminarlo del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: DeactivateDeviceCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dispositivo desactivado
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/assign-cells:
 *   post:
 *     summary: Asignar celdas al dispositivo
 *     description: |
 *       Asigna celdas de parqueo a un dispositivo para su monitoreo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: AssignCellsCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ['cellIds']
 *             properties:
 *               cellIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["1", "2", "3", "4"]
 *     responses:
 *       200:
 *         description: Celdas asignadas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     assignedCells: { type: 'array', items: { type: 'string' } }
 *       400:
 *         description: Celdas inválidas
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/heartbeat:
 *   post:
 *     summary: Registrar heartbeat (admin)
 *     description: |
 *       Endpoint administrativo para registrar heartbeat de un dispositivo.
 *       Útil para testing o simulaciones.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: RecordHeartbeatCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HeartbeatRequest'
 *     responses:
 *       200:
 *         description: Heartbeat registrado
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/detections:
 *   post:
 *     summary: Procesar detecciones (admin)
 *     description: |
 *       Endpoint administrativo para procesar detecciones.
 *       Útil para testing o simulaciones.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: ProcessDetectionResultsCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               detections:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/DetectionResult'
 *     responses:
 *       200:
 *         description: Detecciones procesadas
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/error:
 *   post:
 *     summary: Reportar error del dispositivo
 *     description: |
 *       Registra un error del dispositivo en el sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: ReportErrorCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DeviceError'
 *     responses:
 *       200:
 *         description: Error registrado
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/{id}/regenerate-token:
 *   post:
 *     summary: Regenerar token del dispositivo
 *     description: |
 *       Genera un nuevo token JWT para el dispositivo.
 *       El token anterior quedará inválido.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: RegenerateTokenCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Token regenerado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       404:
 *         description: Dispositivo no encontrado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/devices/commands/bulk-status:
 *   post:
 *     summary: Actualización masiva de estado
 *     description: |
 *       Actualiza el estado de múltiples dispositivos simultáneamente.
 *       
 *       **Permisos requeridos:**
 *       - CAN_MANAGE_DEVICES
 *       
 *       **CQRS:**
 *       - Command: BulkStatusUpdateCommand
 *       - Handler: DeviceCommandHandler
 *     tags:
 *       - Devices (Admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ['deviceIds', 'status']
 *             properties:
 *               deviceIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["device-1", "device-2", "device-3"]
 *               status:
 *                 type: string
 *                 enum: [online, offline, error, maintenance]
 *                 example: 'maintenance'
 *     responses:
 *       200:
 *         description: Estados actualizados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 message: { type: 'string' }
 *                 data:
 *                   type: object
 *                   properties:
 *                     updated: { type: 'number', example: 3 }
 *                     failed: { type: 'number', example: 0 }
 *       400:
 *         description: Datos inválidos
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

module.exports = { deviceSchemas };

