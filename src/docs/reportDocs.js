/**
 * @swagger
 * tags:
 *   - name: Reports - KPIs
 *     description: KPIs y métricas del dashboard principal
 *   - name: Reports - Analytics
 *     description: Análisis avanzado y predicciones
 *   - name: Reports - Reservations
 *     description: Reportes de reservas y eficiencia
 *   - name: Reports - Export
 *     description: Exportación de datos y reportes
 *   - name: Reports - Alerts
 *     description: Alertas del sistema de reportes
 *   - name: Reports - Configuration
 *     description: Configuración de reportes
 *   - name: Reports - Realtime
 *     description: Métricas en tiempo real
 */

/**
 * SCHEMAS DE REPORTES
 */
const reportSchemas = {
  KPIs: {
    type: 'object',
    properties: {
      totalCeldas: {
        type: 'number',
        description: 'Total de celdas del parqueadero',
        example: 100
      },
      celdasDisponibles: {
        type: 'number',
        description: 'Celdas actualmente disponibles',
        example: 35
      },
      celdasOcupadas: {
        type: 'number',
        description: 'Celdas actualmente ocupadas',
        example: 50
      },
      celdasReservadas: {
        type: 'number',
        description: 'Celdas con reserva activa',
        example: 15
      },
      porcentajeOcupacion: {
        type: 'number',
        description: 'Porcentaje de ocupación actual',
        example: 65.0
      },
      totalReservasHoy: {
        type: 'number',
        description: 'Reservas creadas hoy',
        example: 45
      },
      totalUsuariosActivos: {
        type: 'number',
        description: 'Usuarios activos en el sistema',
        example: 250
      },
      ingresosTotales: {
        type: 'number',
        description: 'Ingresos totales del día',
        example: 12500.50
      },
      ingresosMes: {
        type: 'number',
        description: 'Ingresos del mes actual',
        example: 385000
      },
      promedioTiempoReserva: {
        type: 'number',
        description: 'Tiempo promedio de reserva en minutos',
        example: 120
      }
    }
  },

  OccupancyByHour: {
    type: 'object',
    properties: {
      hora: {
        type: 'number',
        description: 'Hora del día (0-23)',
        example: 14
      },
      ocupacion: {
        type: 'number',
        description: 'Porcentaje de ocupación',
        example: 85.5
      },
      celdasOcupadas: {
        type: 'number',
        example: 85
      },
      totalCeldas: {
        type: 'number',
        example: 100
      }
    }
  },

  OccupancyByDay: {
    type: 'object',
    properties: {
      fecha: {
        type: 'string',
        format: 'date',
        example: '2025-11-04'
      },
      ocupacionPromedio: {
        type: 'number',
        description: 'Ocupación promedio del día',
        example: 72.3
      },
      ocupacionMaxima: {
        type: 'number',
        description: 'Ocupación máxima del día',
        example: 95.0
      },
      ocupacionMinima: {
        type: 'number',
        description: 'Ocupación mínima del día',
        example: 15.0
      },
      horaMaximaOcupacion: {
        type: 'number',
        description: 'Hora de máxima ocupación',
        example: 14
      },
      totalReservas: {
        type: 'number',
        example: 65
      },
      ingresos: {
        type: 'number',
        example: 18500
      }
    }
  },

  AdvancedAnalysis: {
    type: 'object',
    properties: {
      tendencias: {
        type: 'object',
        properties: {
          ocupacion: {
            type: 'object',
            properties: {
              actual: { type: 'number', example: 72.5 },
              promedio7dias: { type: 'number', example: 68.3 },
              promedio30dias: { type: 'number', example: 65.8 },
              tendencia: { type: 'string', enum: ['creciente', 'decreciente', 'estable'], example: 'creciente' }
            }
          },
          ingresos: {
            type: 'object',
            properties: {
              hoy: { type: 'number', example: 12500 },
              promedio7dias: { type: 'number', example: 11200 },
              promedio30dias: { type: 'number', example: 10800 },
              tendencia: { type: 'string', example: 'creciente' }
            }
          }
        }
      },
      patrones: {
        type: 'object',
        properties: {
          horasPico: {
            type: 'array',
            items: { type: 'number' },
            example: [8, 9, 14, 18, 19]
          },
          diasMasOcupados: {
            type: 'array',
            items: { type: 'string' },
            example: ['Lunes', 'Viernes']
          },
          duracionPromedioReserva: {
            type: 'number',
            description: 'En minutos',
            example: 145
          }
        }
      },
      anomalias: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            tipo: { type: 'string', example: 'ocupacion_inusual' },
            fecha: { type: 'string', format: 'date-time' },
            descripcion: { type: 'string' },
            severidad: { type: 'string', enum: ['baja', 'media', 'alta'] }
          }
        }
      }
    }
  },

  Predictions: {
    type: 'object',
    properties: {
      ocupacionFutura: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            fecha: { type: 'string', format: 'date' },
            prediccionOcupacion: { type: 'number', example: 75.5 },
            confianza: { type: 'number', minimum: 0, maximum: 1, example: 0.85 }
          }
        }
      },
      ingresosFuturos: {
        type: 'object',
        properties: {
          proximaSemana: { type: 'number', example: 85000 },
          proximoMes: { type: 'number', example: 350000 },
          confianza: { type: 'number', example: 0.78 }
        }
      },
      recomendaciones: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            tipo: { type: 'string', example: 'ajuste_precios' },
            descripcion: { type: 'string' },
            impactoEstimado: { type: 'string' }
          }
        }
      }
    }
  },

  UserBehavior: {
    type: 'object',
    properties: {
      usuariosMasActivos: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
            nombre: { type: 'string' },
            totalReservas: { type: 'number' },
            gastoTotal: { type: 'number' }
          }
        }
      },
      frecuenciaUso: {
        type: 'object',
        properties: {
          diarios: { type: 'number', example: 45 },
          semanales: { type: 'number', example: 120 },
          mensuales: { type: 'number', example: 85 },
          ocasionales: { type: 'number', example: 200 }
        }
      },
      horariosPreferidos: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            hora: { type: 'number' },
            cantidad: { type: 'number' }
          }
        }
      },
      tasaRetencion: {
        type: 'number',
        description: 'Porcentaje de usuarios que regresan',
        example: 68.5
      }
    }
  },

  ReservationReport: {
    type: 'object',
    properties: {
      total: {
        type: 'number',
        description: 'Total de reservas en el período',
        example: 450
      },
      porEstado: {
        type: 'object',
        properties: {
          completadas: { type: 'number', example: 380 },
          canceladas: { type: 'number', example: 50 },
          activas: { type: 'number', example: 15 },
          expiradas: { type: 'number', example: 5 }
        }
      },
      duracionPromedio: {
        type: 'number',
        description: 'Duración promedio en minutos',
        example: 135
      },
      ingresoTotal: {
        type: 'number',
        example: 125000
      },
      reservasPorDia: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            fecha: { type: 'string', format: 'date' },
            cantidad: { type: 'number' },
            ingresos: { type: 'number' }
          }
        }
      }
    }
  },

  ReservationEfficiency: {
    type: 'object',
    properties: {
      tasaUso: {
        type: 'number',
        description: 'Porcentaje de reservas que se usaron',
        example: 94.5
      },
      tasaCancelacion: {
        type: 'number',
        description: 'Porcentaje de reservas canceladas',
        example: 11.1
      },
      tiempoPromedioAnticipacion: {
        type: 'number',
        description: 'Tiempo promedio de anticipación en horas',
        example: 6.5
      },
      celdasMasReservadas: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            cellId: { type: 'string' },
            cantidadReservas: { type: 'number' }
          }
        }
      },
      horariosPopulares: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            hora: { type: 'number' },
            cantidadReservas: { type: 'number' }
          }
        }
      }
    }
  },

  ExportRequest: {
    type: 'object',
    required: ['tipo', 'formato'],
    properties: {
      tipo: {
        type: 'string',
        enum: ['usuarios', 'reservas', 'ingresos', 'ocupacion', 'completo'],
        description: 'Tipo de datos a exportar',
        example: 'reservas'
      },
      formato: {
        type: 'string',
        enum: ['csv', 'excel', 'pdf'],
        description: 'Formato del archivo',
        example: 'excel'
      },
      fechaInicio: {
        type: 'string',
        format: 'date',
        description: 'Fecha de inicio del rango (opcional)',
        example: '2025-11-01'
      },
      fechaFin: {
        type: 'string',
        format: 'date',
        description: 'Fecha de fin del rango (opcional)',
        example: '2025-11-30'
      },
      filtros: {
        type: 'object',
        description: 'Filtros adicionales específicos del tipo',
        properties: {
          estado: { type: 'string', example: 'completada' },
          zona: { type: 'string', example: 'A' }
        }
      }
    }
  },

  ExportResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      message: { type: 'string', example: 'Exportación iniciada' },
      data: {
        type: 'object',
        properties: {
          exportId: {
            type: 'string',
            description: 'ID del proceso de exportación',
            example: 'export-123456'
          },
          estado: {
            type: 'string',
            enum: ['procesando', 'completado', 'error'],
            example: 'procesando'
          },
          urlDescarga: {
            type: 'string',
            description: 'URL para descargar cuando esté listo',
            example: '/api/reports/descargar/export-123456'
          }
        }
      }
    }
  },

  Alert: {
    type: 'object',
    properties: {
      id: { type: 'string', example: 'alert-001' },
      tipo: {
        type: 'string',
        enum: ['ocupacion_alta', 'ocupacion_baja', 'ingreso_bajo', 'celda_inactiva', 'otro'],
        example: 'ocupacion_alta'
      },
      severidad: {
        type: 'string',
        enum: ['baja', 'media', 'alta', 'critica'],
        example: 'alta'
      },
      titulo: { type: 'string', example: 'Ocupación por encima del 90%' },
      descripcion: { type: 'string', example: 'El parqueadero ha alcanzado el 95% de ocupación' },
      timestamp: { type: 'string', format: 'date-time' },
      resuelta: { type: 'boolean', example: false },
      resolucionTimestamp: { type: 'string', format: 'date-time', nullable: true },
      metadata: {
        type: 'object',
        description: 'Datos adicionales de la alerta'
      }
    }
  },

  ReportConfiguration: {
    type: 'object',
    properties: {
      periodicidad: {
        type: 'string',
        enum: ['diario', 'semanal', 'mensual'],
        example: 'diario'
      },
      horaGeneracion: {
        type: 'string',
        format: 'time',
        example: '08:00'
      },
      destinatarios: {
        type: 'array',
        items: { type: 'string', format: 'email' },
        example: ['admin@parkiu.com', 'reportes@parkiu.com']
      },
      tiposReporte: {
        type: 'array',
        items: { type: 'string' },
        example: ['kpis', 'ocupacion', 'ingresos']
      },
      formatoExportacion: {
        type: 'string',
        enum: ['csv', 'excel', 'pdf'],
        example: 'excel'
      },
      alertasActivas: {
        type: 'object',
        properties: {
          ocupacionAlta: { type: 'boolean', example: true },
          ocupacionBaja: { type: 'boolean', example: true },
          ingresoBajo: { type: 'boolean', example: false }
        }
      }
    }
  },

  RealtimeMetrics: {
    type: 'object',
    properties: {
      timestamp: { type: 'string', format: 'date-time' },
      ocupacionActual: { type: 'number', example: 72.5 },
      celdasDisponibles: { type: 'number', example: 27 },
      reservasActivas: { type: 'number', example: 15 },
      vehiculosEnTransito: { type: 'number', example: 3 },
      ingresosDiaActual: { type: 'number', example: 8500 },
      ultimaActualizacion: { type: 'string', format: 'date-time' }
    }
  },

  SystemStatus: {
    type: 'object',
    properties: {
      estado: {
        type: 'string',
        enum: ['operativo', 'degradado', 'critico', 'mantenimiento'],
        example: 'operativo'
      },
      servicios: {
        type: 'object',
        properties: {
          baseDatos: { type: 'string', enum: ['ok', 'warning', 'error'], example: 'ok' },
          websocket: { type: 'string', enum: ['ok', 'warning', 'error'], example: 'ok' },
          dispositivos: { type: 'string', enum: ['ok', 'warning', 'error'], example: 'ok' },
          cache: { type: 'string', enum: ['ok', 'warning', 'error'], example: 'ok' }
        }
      },
      metricas: {
        type: 'object',
        properties: {
          uptime: { type: 'number', description: 'Uptime en segundos', example: 3600000 },
          requestsPerMinute: { type: 'number', example: 150 },
          avgResponseTime: { type: 'number', description: 'En ms', example: 85 }
        }
      },
      dispositivosConectados: {
        type: 'object',
        properties: {
          total: { type: 'number', example: 10 },
          online: { type: 'number', example: 9 },
          offline: { type: 'number', example: 1 }
        }
      }
    }
  },

  PeriodComparison: {
    type: 'object',
    properties: {
      periodo1: {
        type: 'object',
        properties: {
          inicio: { type: 'string', format: 'date' },
          fin: { type: 'string', format: 'date' },
          ocupacionPromedio: { type: 'number' },
          totalReservas: { type: 'number' },
          ingresos: { type: 'number' }
        }
      },
      periodo2: {
        type: 'object',
        properties: {
          inicio: { type: 'string', format: 'date' },
          fin: { type: 'string', format: 'date' },
          ocupacionPromedio: { type: 'number' },
          totalReservas: { type: 'number' },
          ingresos: { type: 'number' }
        }
      },
      diferencias: {
        type: 'object',
        properties: {
          ocupacion: {
            type: 'object',
            properties: {
              absoluta: { type: 'number', example: 5.2 },
              porcentual: { type: 'number', example: 7.8 }
            }
          },
          reservas: {
            type: 'object',
            properties: {
              absoluta: { type: 'number', example: 45 },
              porcentual: { type: 'number', example: 12.5 }
            }
          },
          ingresos: {
            type: 'object',
            properties: {
              absoluta: { type: 'number', example: 15000 },
              porcentual: { type: 'number', example: 15.3 }
            }
          }
        }
      }
    }
  }
};

/**
 * @swagger
 * /api/reports/available-date-range:
 *   get:
 *     summary: Obtener rango de fechas disponibles
 *     description: |
 *       Obtiene el rango de fechas para el cual hay datos disponibles.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **CQRS:**
 *       - Query: GetAvailableDateRangeQuery
 *       - Handler: GetAvailableDateRangeHandler
 *     tags:
 *       - Reports - KPIs
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Rango de fechas disponibles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     fechaInicio: { type: 'string', format: 'date', example: '2025-01-01' }
 *                     fechaFin: { type: 'string', format: 'date', example: '2025-11-04' }
 *                     diasDisponibles: { type: 'number', example: 308 }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/kpis:
 *   get:
 *     summary: Obtener KPIs del sistema
 *     description: |
 *       Obtiene los indicadores clave de rendimiento del parqueadero.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **KPIs incluidos:**
 *       - Ocupación actual y disponibilidad
 *       - Total de reservas del día
 *       - Usuarios activos
 *       - Ingresos totales y del mes
 *       - Tiempo promedio de reserva
 *       
 *       **CQRS:**
 *       - Query: GetKPIsQuery
 *       - Handler: GetKPIsHandler
 *     tags:
 *       - Reports - KPIs
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: KPIs del sistema
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   $ref: '#/components/schemas/KPIs'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/ocupacion/hora:
 *   get:
 *     summary: Obtener ocupación por hora
 *     description: |
 *       Obtiene datos de ocupación del parqueadero desglosados por hora.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **Parámetros opcionales:**
 *       - fecha: Fecha específica (default: hoy)
 *       
 *       **CQRS:**
 *       - Query: GetOccupancyByHourQuery
 *       - Handler: GetOccupancyByHourHandler
 *     tags:
 *       - Reports - KPIs
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fecha
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha a consultar (YYYY-MM-DD)
 *         example: '2025-11-04'
 *     responses:
 *       200:
 *         description: Ocupación por hora
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/OccupancyByHour'
 *       400:
 *         description: Fecha inválida
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/ocupacion/dia:
 *   get:
 *     summary: Obtener ocupación por día
 *     description: |
 *       Obtiene datos de ocupación del parqueadero desglosados por día.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **Parámetros:**
 *       - fechaInicio: Fecha de inicio del rango (requerido)
 *       - fechaFin: Fecha de fin del rango (requerido)
 *       
 *       **Nota:** Usa datos históricos precalculados para mejor performance.
 *       
 *       **CQRS:**
 *       - Query: GetOccupancyByDayQuery
 *       - Handler: GetOccupancyByDayHandler
 *     tags:
 *       - Reports - KPIs
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fechaInicio
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: '2025-11-01'
 *       - in: query
 *         name: fechaFin
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: '2025-11-30'
 *     responses:
 *       200:
 *         description: Ocupación por día
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean', example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/OccupancyByDay'
 *       400:
 *         description: Fechas inválidas o faltantes
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/analisis-avanzado:
 *   get:
 *     summary: Obtener análisis avanzado
 *     description: |
 *       Obtiene análisis avanzado con tendencias, patrones y anomalías.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_ANALYTICS
 *       
 *       **Incluye:**
 *       - Tendencias de ocupación e ingresos
 *       - Patrones de uso (horas pico, días más ocupados)
 *       - Detección de anomalías
 *       - Duración promedio de reservas
 *       
 *       **CQRS:**
 *       - Query: GetAdvancedAnalysisQuery
 *       - Handler: GetAdvancedAnalysisHandler
 *     tags:
 *       - Reports - Analytics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: periodo
 *         schema:
 *           type: string
 *           enum: ['7dias', '30dias', '90dias']
 *         description: Período de análisis
 *         example: '30dias'
 *     responses:
 *       200:
 *         description: Análisis avanzado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/AdvancedAnalysis'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/predicciones:
 *   get:
 *     summary: Obtener predicciones
 *     description: |
 *       Obtiene predicciones de ocupación e ingresos futuros.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_ANALYTICS
 *       
 *       **Incluye:**
 *       - Predicción de ocupación futura
 *       - Predicción de ingresos
 *       - Nivel de confianza de predicciones
 *       - Recomendaciones basadas en predicciones
 *       
 *       **CQRS:**
 *       - Query: GetPredictionsQuery
 *       - Handler: GetPredictionsHandler
 *     tags:
 *       - Reports - Analytics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: diasFuturos
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 30
 *         description: Cantidad de días a predecir
 *         example: 7
 *     responses:
 *       200:
 *         description: Predicciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/Predictions'
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/recomendaciones:
 *   get:
 *     summary: Obtener recomendaciones del sistema
 *     description: |
 *       Obtiene recomendaciones inteligentes basadas en análisis de datos.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_RECOMMENDATIONS
 *       
 *       **Incluye:**
 *       - Recomendaciones de optimización
 *       - Ajustes sugeridos de precios
 *       - Mejoras de eficiencia
 *       - Acciones preventivas
 *       
 *       **CQRS:**
 *       - Query: GetRecommendationsQuery
 *       - Handler: GetRecommendationsHandler
 *     tags:
 *       - Reports - Analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recomendaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id: { type: 'string' }
 *                       tipo: { type: 'string', example: 'ajuste_precios' }
 *                       titulo: { type: 'string' }
 *                       descripcion: { type: 'string' }
 *                       prioridad: { type: 'string', enum: ['baja', 'media', 'alta'] }
 *                       impactoEstimado: { type: 'string' }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/usuarios/comportamiento:
 *   get:
 *     summary: Obtener análisis de comportamiento de usuarios
 *     description: |
 *       Analiza el comportamiento de los usuarios del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **Incluye:**
 *       - Usuarios más activos
 *       - Frecuencia de uso
 *       - Horarios preferidos
 *       - Tasa de retención
 *       
 *       **CQRS:**
 *       - Query: GetUserBehaviorQuery
 *       - Handler: GetUserBehaviorHandler
 *     tags:
 *       - Reports - Analytics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: periodo
 *         schema:
 *           type: string
 *           enum: ['7dias', '30dias', '90dias']
 *         example: '30dias'
 *       - in: query
 *         name: limite
 *         schema:
 *           type: integer
 *         description: Límite de usuarios más activos a mostrar
 *         example: 10
 *     responses:
 *       200:
 *         description: Análisis de comportamiento
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/UserBehavior'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/reservas:
 *   get:
 *     summary: Obtener reporte de reservas
 *     description: |
 *       Obtiene reporte detallado de reservas del sistema.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **CQRS:**
 *       - Query: GetReservationReportsQuery
 *       - Handler: GetReservationReportsHandler
 *     tags:
 *       - Reports - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fechaInicio
 *         schema:
 *           type: string
 *           format: date
 *         example: '2025-11-01'
 *       - in: query
 *         name: fechaFin
 *         schema:
 *           type: string
 *           format: date
 *         example: '2025-11-30'
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: ['completada', 'cancelada', 'activa', 'expirada']
 *         description: Filtrar por estado
 *     responses:
 *       200:
 *         description: Reporte de reservas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/ReservationReport'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/reservas/eficiencia:
 *   get:
 *     summary: Obtener eficiencia de reservas
 *     description: |
 *       Obtiene métricas de eficiencia del sistema de reservas.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **Incluye:**
 *       - Tasa de uso de reservas
 *       - Tasa de cancelación
 *       - Tiempo de anticipación promedio
 *       - Celdas más reservadas
 *       - Horarios populares
 *       
 *       **CQRS:**
 *       - Query: GetReservationEfficiencyQuery
 *       - Handler: GetReservationEfficiencyHandler
 *     tags:
 *       - Reports - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: periodo
 *         schema:
 *           type: string
 *           enum: ['7dias', '30dias', '90dias']
 *         example: '30dias'
 *     responses:
 *       200:
 *         description: Eficiencia de reservas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/ReservationEfficiency'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/exportar:
 *   post:
 *     summary: Exportar datos del sistema
 *     description: |
 *       Inicia el proceso de exportación de datos en el formato especificado.
 *       
 *       **Permisos requeridos:**
 *       - CAN_EXPORT_REPORTS
 *       
 *       **Formatos soportados:**
 *       - CSV: Valores separados por comas
 *       - Excel: Archivo .xlsx
 *       - PDF: Documento PDF formateado
 *       
 *       **Tipos de exportación:**
 *       - usuarios: Lista de usuarios
 *       - reservas: Historial de reservas
 *       - ingresos: Reporte de ingresos
 *       - ocupacion: Datos de ocupación
 *       - completo: Exportación completa del sistema
 *       
 *       **CQRS:**
 *       - Command: ExportDataCommand
 *       - Handler: ExportDataHandler
 *     tags:
 *       - Reports - Export
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ExportRequest'
 *           examples:
 *             exportReservas:
 *               summary: Exportar reservas a Excel
 *               value:
 *                 tipo: 'reservas'
 *                 formato: 'excel'
 *                 fechaInicio: '2025-11-01'
 *                 fechaFin: '2025-11-30'
 *             exportUsuarios:
 *               summary: Exportar usuarios a CSV
 *               value:
 *                 tipo: 'usuarios'
 *                 formato: 'csv'
 *     responses:
 *       200:
 *         description: Exportación iniciada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ExportResponse'
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/descargar/{id}:
 *   get:
 *     summary: Descargar reporte exportado
 *     description: |
 *       Descarga un reporte previamente exportado.
 *       
 *       **Permisos requeridos:**
 *       - CAN_EXPORT_REPORTS
 *       
 *       **Nota:** El ID se obtiene de la respuesta del endpoint de exportación.
 *       
 *       **CQRS:**
 *       - Query: DownloadReportQuery
 *       - Handler: DownloadReportHandler
 *     tags:
 *       - Reports - Export
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del reporte exportado
 *         example: 'export-123456'
 *     responses:
 *       200:
 *         description: Archivo del reporte
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Reporte no encontrado o expirado
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/alertas:
 *   get:
 *     summary: Obtener alertas del sistema
 *     description: |
 *       Obtiene las alertas generadas por el sistema de reportes.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **Tipos de alertas:**
 *       - ocupacion_alta: Ocupación por encima del umbral
 *       - ocupacion_baja: Ocupación muy baja
 *       - ingreso_bajo: Ingresos por debajo de lo esperado
 *       - celda_inactiva: Celda sin uso prolongado
 *       
 *       **CQRS:**
 *       - Query: GetAlertsQuery
 *       - Handler: GetAlertsHandler
 *     tags:
 *       - Reports - Alerts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: resuelta
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado de resolución
 *       - in: query
 *         name: severidad
 *         schema:
 *           type: string
 *           enum: ['baja', 'media', 'alta', 'critica']
 *         description: Filtrar por severidad
 *       - in: query
 *         name: tipo
 *         schema:
 *           type: string
 *         description: Filtrar por tipo de alerta
 *     responses:
 *       200:
 *         description: Lista de alertas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Alert'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/alertas/{id}/resolver:
 *   put:
 *     summary: Marcar alerta como resuelta
 *     description: |
 *       Marca una alerta como resuelta y registra el timestamp.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **CQRS:**
 *       - Command: ResolveAlertCommand
 *       - Handler: ResolveAlertHandler
 *     tags:
 *       - Reports - Alerts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la alerta
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notas:
 *                 type: string
 *                 description: Notas sobre la resolución (opcional)
 *     responses:
 *       200:
 *         description: Alerta marcada como resuelta
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 message: { type: 'string', example: 'Alerta resuelta' }
 *       404:
 *         description: Alerta no encontrada
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/configuracion:
 *   get:
 *     summary: Obtener configuración de reportes
 *     description: |
 *       Obtiene la configuración actual del sistema de reportes.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **CQRS:**
 *       - Query: GetReportConfigurationQuery
 *       - Handler: GetReportConfigurationHandler
 *     tags:
 *       - Reports - Configuration
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Configuración de reportes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/ReportConfiguration'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *   put:
 *     summary: Actualizar configuración de reportes
 *     description: |
 *       Actualiza la configuración del sistema de reportes.
 *       
 *       **Permisos requeridos:**
 *       - CAN_CONFIGURE_REPORTS
 *       
 *       **CQRS:**
 *       - Command: UpdateReportConfigurationCommand
 *       - Handler: UpdateReportConfigurationHandler
 *     tags:
 *       - Reports - Configuration
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReportConfiguration'
 *     responses:
 *       200:
 *         description: Configuración actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 message: { type: 'string', example: 'Configuración actualizada' }
 *       400:
 *         description: Configuración inválida
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/tiempo-real:
 *   get:
 *     summary: Obtener métricas en tiempo real
 *     description: |
 *       Obtiene métricas actuales del sistema en tiempo real.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **Incluye:**
 *       - Ocupación actual
 *       - Celdas disponibles
 *       - Reservas activas
 *       - Vehículos en tránsito
 *       - Ingresos del día
 *       
 *       **Actualización:** Datos actualizados cada pocos segundos
 *       
 *       **CQRS:**
 *       - Query: GetRealtimeMetricsQuery
 *       - Handler: GetRealtimeMetricsHandler
 *     tags:
 *       - Reports - Realtime
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Métricas en tiempo real
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/RealtimeMetrics'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/system-status:
 *   get:
 *     summary: Obtener estado del sistema
 *     description: |
 *       Obtiene el estado de salud del sistema completo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **Incluye:**
 *       - Estado general del sistema
 *       - Estado de servicios (BD, WebSocket, dispositivos, cache)
 *       - Métricas de performance
 *       - Dispositivos conectados
 *       
 *       **CQRS:**
 *       - Query: GetSystemStatusQuery
 *       - Handler: GetSystemStatusHandler
 *     tags:
 *       - Reports - Realtime
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estado del sistema
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/SystemStatus'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /api/reports/comparacion:
 *   get:
 *     summary: Comparar dos períodos
 *     description: |
 *       Compara métricas entre dos períodos de tiempo.
 *       
 *       **Permisos requeridos:**
 *       - CAN_VIEW_REPORTS
 *       
 *       **Parámetros requeridos:**
 *       - fechaInicio1, fechaFin1: Rango del primer período
 *       - fechaInicio2, fechaFin2: Rango del segundo período
 *       
 *       **Incluye:**
 *       - Datos de ambos períodos
 *       - Diferencias absolutas y porcentuales
 *       - Comparación de ocupación, reservas e ingresos
 *       
 *       **CQRS:**
 *       - Query: GetPeriodComparisonQuery
 *       - Handler: GetPeriodComparisonHandler
 *     tags:
 *       - Reports - Analytics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fechaInicio1
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: '2025-10-01'
 *       - in: query
 *         name: fechaFin1
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: '2025-10-31'
 *       - in: query
 *         name: fechaInicio2
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: '2025-11-01'
 *       - in: query
 *         name: fechaFin2
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: '2025-11-30'
 *     responses:
 *       200:
 *         description: Comparación de períodos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: 'boolean' }
 *                 data:
 *                   $ref: '#/components/schemas/PeriodComparison'
 *       400:
 *         description: Parámetros inválidos o faltantes
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

module.exports = { reportSchemas };

