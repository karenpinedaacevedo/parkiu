const express = require('express');
const router = express.Router();

// Endpoint para simular cambios en tiempo real
router.get('/test-realtime', (req, res) => {
  console.log('🧪 Endpoint de prueba de tiempo real llamado');
  
  // Generar datos que cambien cada vez
  const states = ['disponible', 'ocupado', 'reservado', 'inhabilitado'];
  const getRandomState = () => states[Math.floor(Math.random() * states.length)];
  
  const parkingCells = [
    { idStatic: 'A1', state: getRandomState(), ubicacion: 'Zona A', tipo: 'Normal' },
    { idStatic: 'A2', state: getRandomState(), ubicacion: 'Zona A', tipo: 'Normal' },
    { idStatic: 'A3', state: getRandomState(), ubicacion: 'Zona A', tipo: 'Normal' },
    { idStatic: 'B1', state: getRandomState(), ubicacion: 'Zona B', tipo: 'Normal' },
    { idStatic: 'B2', state: getRandomState(), ubicacion: 'Zona B', tipo: 'Normal' },
    { idStatic: 'B3', state: getRandomState(), ubicacion: 'Zona B', tipo: 'Normal' },
  ];
  
  // Calcular estadísticas basadas en los estados generados
  const total = parkingCells.length;
  const disponibles = parkingCells.filter(c => c.state === 'disponible').length;
  const ocupados = parkingCells.filter(c => c.state === 'ocupado').length;
  const reservados = parkingCells.filter(c => c.state === 'reservado').length;
  const mantenimiento = parkingCells.filter(c => c.state === 'inhabilitado').length;
  const ocupacionPorcentaje = Math.round(((ocupados + reservados) / total) * 100);
  
  const testData = {
    Parqueaderos: parkingCells.map(cell => ({
      parquederoid: parseInt(cell.idStatic.replace(/[A-Z]/g, '')),
      Estado: cell.state.charAt(0).toUpperCase() + cell.state.slice(1),
      Ubicacion: cell.ubicacion
    })),
    Estadisticas: {
      total,
      disponibles,
      ocupados,
      reservados,
      mantenimiento,
      ocupacionPorcentaje
    },
    Recomendaciones: [
      { id: 1, mensaje: 'Recomendación de prueba 1', tipo: 'info' },
      { id: 2, mensaje: 'Recomendación de prueba 2', tipo: 'warning' }
    ],
    timestamp: new Date().toISOString()
  };
  
  console.log('📊 Datos generados:', testData.Estadisticas);
  res.json(testData);
});

// Endpoint para simular notificaciones
router.post('/test-notification', (req, res) => {
  console.log('🔔 Simulando notificación:', req.body);
  res.json({ success: true, message: 'Notificación simulada' });
});

// Endpoint público para dashboard (sin autenticación) - Formato real
router.get('/dashboard', (req, res) => {
  console.log('🧪 Endpoint público de dashboard llamado');
  
  // Generar datos que cambien cada vez
  const states = ['disponible', 'ocupado', 'reservado', 'inhabilitado'];
  const getRandomState = () => states[Math.floor(Math.random() * states.length)];
  
  const parkingCells = [
    { idStatic: 'A1', state: getRandomState(), ubicacion: 'Zona A' },
    { idStatic: 'A2', state: getRandomState(), ubicacion: 'Zona A' },
    { idStatic: 'A3', state: getRandomState(), ubicacion: 'Zona A' },
    { idStatic: 'B1', state: getRandomState(), ubicacion: 'Zona B' },
    { idStatic: 'B2', state: getRandomState(), ubicacion: 'Zona B' },
    { idStatic: 'B3', state: getRandomState(), ubicacion: 'Zona B' },
  ];
  
  // Calcular estadísticas basadas en los estados generados
  const total = parkingCells.length;
  const disponibles = parkingCells.filter(c => c.state === 'disponible').length;
  const ocupados = parkingCells.filter(c => c.state === 'ocupado').length;
  const reservados = parkingCells.filter(c => c.state === 'reservado').length;
  const mantenimiento = parkingCells.filter(c => c.state === 'inhabilitado').length;
  const ocupacionPorcentaje = Math.round(((ocupados + reservados) / total) * 100);
  
  const testData = {
    Parqueaderos: parkingCells.map(cell => ({
      parquederoid: parseInt(cell.idStatic.replace(/[A-Z]/g, '')),
      Estado: cell.state.charAt(0).toUpperCase() + cell.state.slice(1),
      Ubicacion: cell.ubicacion
    })),
    Estadisticas: {
      total,
      disponibles,
      ocupados,
      reservados,
      mantenimiento,
      ocupacionPorcentaje
    },
    Recomendaciones: [
      { id: 1, mensaje: 'Recomendación de prueba 1', tipo: 'info' },
      { id: 2, mensaje: 'Recomendación de prueba 2', tipo: 'warning' }
    ]
  };
  
  console.log('📊 Datos del dashboard público generados:', testData.Estadisticas);
  res.json(testData);
});

module.exports = router;
