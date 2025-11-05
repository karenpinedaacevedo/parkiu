const express = require('express');
const { authMiddleware } = require('../middlewares/auth/authMiddleware');
const requirePermission = require('../middlewares/auth/requirePermission');
const { PERMISSIONS } = require('../../config/permissions');
const RealtimeEvents = require('../../infrastructure/websocket/realtimeEvents');

// Simulación en memoria (en producción usar Redis o similar)
let simulationState = {
  isRunning: false,
  intervalId: null,
  interval: 5000
};

module.exports = ({ authService, tokenBlacklist, io }) => {
  const router = express.Router();

  // Solo en desarrollo
  if (process.env.NODE_ENV === 'development') {
    
    // Iniciar simulación
    router.post('/start', authMiddleware(authService, tokenBlacklist), (req, res) => {
      try {
        const { interval = 5000 } = req.body;
        
        if (simulationState.isRunning) {
          return res.json({
            success: false,
            message: 'La simulación ya está ejecutándose'
          });
        }

        // Importar el script de simulación dinámicamente
        const { spawn } = require('child_process');
        const path = require('path');
        
        const scriptPath = path.resolve(__dirname, '../../scripts/enhancedRealtimeDemo.js');
        
        // Ejecutar el script de simulación
        const simulationProcess = spawn('node', [scriptPath], {
          stdio: 'pipe',
          env: { ...process.env, SIMULATION_INTERVAL: interval }
        });

        simulationState.isRunning = true;
        simulationState.interval = interval;
        simulationState.process = simulationProcess;

        // Manejar salida del proceso
        simulationProcess.stdout.on('data', (data) => {
          console.log(`[Simulación] ${data.toString()}`);
        });

        simulationProcess.stderr.on('data', (data) => {
          console.error(`[Simulación Error] ${data.toString()}`);
        });

        simulationProcess.on('close', (code) => {
          console.log(`[Simulación] Proceso terminado con código ${code}`);
          simulationState.isRunning = false;
          simulationState.process = null;
        });

        res.json({
          success: true,
          message: 'Simulación iniciada',
          data: { interval }
        });

      } catch (error) {
        console.error('Error iniciando simulación:', error);
        res.status(500).json({
          success: false,
          message: 'Error iniciando simulación',
          error: error.message
        });
      }
    });

    // Detener simulación
    router.post('/stop', authMiddleware(authService, tokenBlacklist), (req, res) => {
      try {
        if (!simulationState.isRunning) {
          return res.json({
            success: false,
            message: 'La simulación no está ejecutándose'
          });
        }

        if (simulationState.process) {
          simulationState.process.kill('SIGTERM');
          simulationState.process = null;
        }

        simulationState.isRunning = false;

        res.json({
          success: true,
          message: 'Simulación detenida'
        });

      } catch (error) {
        console.error('Error deteniendo simulación:', error);
        res.status(500).json({
          success: false,
          message: 'Error deteniendo simulación',
          error: error.message
        });
      }
    });

    // Reset simulación
    router.post('/reset', authMiddleware(authService, tokenBlacklist), (req, res) => {
      try {
        // Detener simulación si está corriendo
        if (simulationState.isRunning && simulationState.process) {
          simulationState.process.kill('SIGTERM');
          simulationState.process = null;
        }

        simulationState.isRunning = false;

        // Enviar notificación de reset
        const realtimeEvents = new RealtimeEvents(global.io);
        realtimeEvents.emitNotification('info', 'Sistema reseteado - Todas las celdas disponibles');

        res.json({
          success: true,
          message: 'Simulación reseteada'
        });

      } catch (error) {
        console.error('Error reseteando simulación:', error);
        res.status(500).json({
          success: false,
          message: 'Error reseteando simulación',
          error: error.message
        });
      }
    });

    // Ejecutar cambio individual
    router.post('/trigger', authMiddleware(authService, tokenBlacklist), (req, res) => {
      try {
        // Importar funciones de simulación
        const path = require('path');
        const mongoose = require('mongoose');
        const ParkingCell = require(path.resolve(__dirname, '../../infrastructure/database/models/ParkingCell.js'));

        // Ejecutar un cambio aleatorio
        executeRandomChange().then(() => {
          res.json({
            success: true,
            message: 'Cambio individual ejecutado'
          });
        }).catch(error => {
          res.status(500).json({
            success: false,
            message: 'Error ejecutando cambio individual',
            error: error.message
          });
        });

      } catch (error) {
        console.error('Error ejecutando cambio individual:', error);
        res.status(500).json({
          success: false,
          message: 'Error ejecutando cambio individual',
          error: error.message
        });
      }
    });

    // Estado de la simulación
    router.get('/status', authMiddleware(authService, tokenBlacklist), (req, res) => {
      res.json({
        success: true,
        data: {
          isRunning: simulationState.isRunning,
          interval: simulationState.interval
        }
      });
    });
  }

  return router;
};

// Función auxiliar para ejecutar cambios aleatorios
async function executeRandomChange() {
  const STATES = ['disponible', 'ocupado', 'reservado', 'inhabilitado'];
  const REASONS = [
    'Reunión de trabajo',
    'Cliente importante', 
    'Mantenimiento programado',
    'Evento especial',
    'Emergencia',
    'Demostración del sistema'
  ];

  function randomChoice(arr) { 
    return arr[Math.floor(Math.random() * arr.length)]; 
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  const id = randomInt(1, 50);
  const state = randomChoice(STATES);
  
  const update = {
    state,
    lastModifiedDate: new Date(),
    lastModifiedBy: 'manual-trigger'
  };

  if (state === 'reservado') {
    const now = new Date();
    const end = new Date(now.getTime() + randomInt(30, 120) * 60000);
    update.reservationDetails = {
      reservedBy: 'demo-user',
      startTime: now.toISOString(),
      endTime: end.toISOString(),
      reason: randomChoice(REASONS)
    };
  } else {
    update.reservationDetails = undefined;
  }

  await ParkingCell.updateOne(
    { idStatic: id },
    { $set: { idStatic: id, ...update } },
    { upsert: true }
  );

  console.log(`🎲 Cambio manual: Celda ${id} -> ${state}`);
}



