const mongoose = require('mongoose');

const dailyStatsSchema = new mongoose.Schema({
  fecha: {
    type: Date,
    required: true,
    unique: true,
    index: true
  },
  ocupacion: {
    promedio: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    pico: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    valle: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    totalReservas: {
      type: Number,
      default: 0
    }
  },
  usuarios: {
    nuevos: {
      type: Number,
      default: 0
    },
    activos: {
      type: Number,
      default: 0
    },
    totalRegistrados: {
      type: Number,
      default: 0
    }
  },
  reservas: {
    totales: {
      type: Number,
      default: 0
    },
    completadas: {
      type: Number,
      default: 0
    },
    canceladas: {
      type: Number,
      default: 0
    },
    enProgreso: {
      type: Number,
      default: 0
    },
    tasaCompletitud: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  metadatos: {
    totalCeldas: {
      type: Number,
      default: 0
    },
    celdasOcupadasPico: {
      type: Number,
      default: 0
    },
    horasPico: {
      type: [Number],
      default: []
    }
  },
  // NUEVO: Análisis de Comportamiento
  comportamiento: {
    patronesHora: [{
      hora: { type: Number, min: 0, max: 23 },
      usuarios: { type: Number, default: 0 },
      registros: { type: Number, default: 0 }
    }],
    zonas: [{
      zona: { type: String },
      usuarios: { type: Number, default: 0 }
    }],
    frecuencia: [{
      rango: { type: String },
      usuarios: { type: Number, default: 0 }
    }]
  },
  // NUEVO: Análisis Operacional
  operacional: {
    distribucionHora: [{
      hora: { type: Number, min: 0, max: 23 },
      reservas: { type: Number, default: 0 }
    }],
    cancelaciones: [{
      motivo: { type: String },
      cantidad: { type: Number, default: 0 }
    }],
    tiempoPromedioReserva: {
      type: Number,
      default: 0
    },
    duracionPromedio: {
      type: Number,
      default: 0
    },
    celdasMasUsadas: [{
      cellId: { type: String },
      location: { type: String },
      reservas: { type: Number, default: 0 }
    }]
  },
  calculadoEn: {
    type: Date,
    default: Date.now
  },
  version: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true,
  collection: 'dailystats'
});

// Índices para consultas rápidas
dailyStatsSchema.index({ fecha: -1 });
dailyStatsSchema.index({ calculadoEn: -1 });

// Método estático para obtener estadísticas de un rango
dailyStatsSchema.statics.getStatsForRange = async function(fechaInicio, fechaFin) {
  return this.find({
    fecha: { $gte: fechaInicio, $lte: fechaFin }
  }).sort({ fecha: 1 }).lean();
};

// Método estático para calcular promedios de un rango
dailyStatsSchema.statics.calculateAverages = async function(fechaInicio, fechaFin) {
  const stats = await this.getStatsForRange(fechaInicio, fechaFin);
  
  if (stats.length === 0) {
    return null;
  }
  
  const totalDias = stats.length;
  
  return {
    ocupacion: {
      promedio: Math.round(stats.reduce((sum, s) => sum + s.ocupacion.promedio, 0) / totalDias),
      pico: Math.max(...stats.map(s => s.ocupacion.pico)),
      valle: Math.min(...stats.map(s => s.ocupacion.valle)),
      totalReservas: stats.reduce((sum, s) => sum + s.ocupacion.totalReservas, 0)
    },
    usuarios: {
      nuevos: stats.reduce((sum, s) => sum + s.usuarios.nuevos, 0),
      activos: Math.round(stats.reduce((sum, s) => sum + s.usuarios.activos, 0) / totalDias),
      totalRegistrados: stats[stats.length - 1]?.usuarios.totalRegistrados || 0
    },
    reservas: {
      totales: stats.reduce((sum, s) => sum + s.reservas.totales, 0),
      completadas: stats.reduce((sum, s) => sum + s.reservas.completadas, 0),
      canceladas: stats.reduce((sum, s) => sum + s.reservas.canceladas, 0),
      tasaCompletitud: Math.round(stats.reduce((sum, s) => sum + s.reservas.tasaCompletitud, 0) / totalDias)
    },
    diasCalculados: totalDias
  };
};

// Método para verificar si existe estadística para una fecha
dailyStatsSchema.statics.existsForDate = async function(fecha) {
  const count = await this.countDocuments({ fecha });
  return count > 0;
};

// Método para obtener el rango de fechas disponibles
dailyStatsSchema.statics.getAvailableDateRange = async function() {
  const count = await this.countDocuments();
  
  if (count === 0) {
    return {
      hasData: false,
      oldestDate: null,
      newestDate: null,
      totalDays: 0
    };
  }
  
  const [oldest, newest] = await Promise.all([
    this.findOne({}).sort({ fecha: 1 }).select('fecha').lean(),
    this.findOne({}).sort({ fecha: -1 }).select('fecha').lean()
  ]);
  
  return {
    hasData: true,
    oldestDate: oldest.fecha,
    newestDate: newest.fecha,
    totalDays: count
  };
};

const DailyStats = mongoose.model('DailyStats', dailyStatsSchema);

module.exports = DailyStats;

