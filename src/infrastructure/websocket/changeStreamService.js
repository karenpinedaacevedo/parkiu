const mongoService = require('../database/mongoService');
const ParkingCell = require('../database/models/ParkingCell');
const User = require('../database/models/User');
const Recommendation = require('../database/models/Recommendation');

class ChangeStreamService {
  constructor() {
    this.changeStreams = new Map();
    this.io = null;
  }

  setSocketIO(io) {
    this.io = io;
  }

  async startChangeStreams() {
    if (!mongoService.isConnected) {
      await mongoService.connect();
    }

    // ⚡ REGLA: SOLO Change Streams, NO polling, NO fallbacks
    console.log('🔌 Iniciando Change Streams (MongoDB Replica Set REQUERIDO)...');
    
    try {
      await this.startParkingCellChangeStream();
      await this.startUserChangeStream();
      await this.startRecommendationChangeStream();
      console.log('✅ Change Streams iniciados correctamente (REAL-TIME)');
      console.log('📡 Sistema en modo REALTIME puro - Sin polling ni fallbacks');
    } catch (error) {
      console.error('❌ ERROR CRÍTICO: MongoDB NO soporta Change Streams');
      console.error('📋 Razón:', error.message);
      console.error('');
      console.error('🔧 SOLUCIÓN REQUERIDA:');
      console.error('   MongoDB DEBE estar configurado como Replica Set para realtime.');
      console.error('   Railway MongoDB viene con Replica Set por defecto.');
      console.error('   Si estás en desarrollo local, configura un replica set.');
      console.error('');
      console.error('⚠️  El sistema NO funcionará en tiempo real sin Change Streams.');
      console.error('⚠️  NO se usará polling como fallback (regla de negocio).');
      
      // Lanzar error para que el sistema falle explícitamente
      throw new Error('Change Streams NO disponibles - MongoDB Replica Set REQUERIDO');
    }
  }

  async startParkingCellChangeStream() {
    try {
      const changeStream = ParkingCell.watch([
        {
          $match: {
            $or: [
              { 'fullDocument.state': { $exists: true } },
              { 'updateDescription.updatedFields.state': { $exists: true } }
            ]
          }
        }
      ]);

      changeStream.on('change', (change) => {
        console.log('🔄 Cambio detectado en ParkingCell:', change.operationType);
        
        if (this.io) {
          this.handleParkingCellChange(change);
        }
      });

      changeStream.on('error', (error) => {
        console.error('❌ Error en ParkingCell Change Stream:', error);
      });

      this.changeStreams.set('parkingCells', changeStream);
    } catch (error) {
      console.error('❌ Error iniciando ParkingCell Change Stream:', error);
      throw error;
    }
  }

  async startUserChangeStream() {
    try {
      // Configurar Change Stream con fullDocument para obtener el documento completo en updates
      const changeStream = User.watch([], {
        fullDocument: 'updateLookup' // Obtener el documento completo después de una actualización
      });

      changeStream.on('change', (change) => {
        console.log('🔄 Cambio detectado en User:', change.operationType);
        
        if (this.io) {
          this.handleUserChange(change);
        }
      });

      changeStream.on('error', (error) => {
        console.error('❌ Error en User Change Stream:', error);
      });

      this.changeStreams.set('users', changeStream);
    } catch (error) {
      console.error('❌ Error iniciando User Change Stream:', error);
      throw error;
    }
  }

  async startRecommendationChangeStream() {
    try {
      const changeStream = Recommendation.watch();

      changeStream.on('change', (change) => {
        console.log('🔄 Cambio detectado en Recommendation:', change.operationType);
        
        if (this.io) {
          this.handleRecommendationChange(change);
        }
      });

      changeStream.on('error', (error) => {
        console.error('❌ Error en Recommendation Change Stream:', error);
      });

      this.changeStreams.set('recommendations', changeStream);
    } catch (error) {
      console.error('❌ Error iniciando Recommendation Change Stream:', error);
      throw error;
    }
  }

  async handleParkingCellChange(change) {
    const { operationType, fullDocument, documentKey, updateDescription } = change;
    const ParkingCell = require('../database/models/ParkingCell');
    
    let eventData = {
      operationType,
      id: documentKey._id.toString(),
      idStatic: fullDocument?.idStatic || updateDescription?.updatedFields?.idStatic,
      timestamp: new Date().toISOString()
    };

    switch (operationType) {
      case 'insert':
        eventData.data = fullDocument;
        this.io.emit('parkingCellCreated', eventData);
        break;
        
      case 'update':
        // IMPORTANTE: Obtener el documento completo después de la actualización
        // para que el frontend tenga toda la información
        try {
          const completeCell = await ParkingCell.findById(documentKey._id).lean();
          if (completeCell) {
            eventData.data = completeCell;
            eventData.updatedFields = updateDescription.updatedFields;
            eventData.previousData = updateDescription.removedFields;
            
            // Emitir a la sala 'parkingCells' para clientes web autenticados
            const socketsInRoom = await this.io.in('parkingCells').fetchSockets();
            console.log(`📡 Sala 'parkingCells' tiene ${socketsInRoom.length} clientes conectados`);
            
            this.io.to('parkingCells').emit('parkingCellUpdated', eventData);
            console.log(`📡 Emitido a sala 'parkingCells': Celda ${completeCell.idStatic} → ${completeCell.state}`);
            
            // También emitir globalmente para clientes que no estén en salas
            this.io.emit('parkingCellUpdated', eventData);
            console.log(`📡 Emitido globalmente: Celda ${completeCell.idStatic} → ${completeCell.state}`);
            console.log(`📡 Payload completo:`, JSON.stringify(eventData, null, 2));
          }
        } catch (error) {
          console.error('Error obteniendo celda completa:', error);
          // Fallback: enviar solo los campos actualizados
          eventData.data = updateDescription.updatedFields;
          eventData.previousData = updateDescription.removedFields;
          this.io.to('parkingCells').emit('parkingCellUpdated', eventData);
          this.io.emit('parkingCellUpdated', eventData);
        }
        break;
        
      case 'delete':
        this.io.emit('parkingCellDeleted', eventData);
        break;
        
      case 'replace':
        eventData.data = fullDocument;
        this.io.emit('parkingCellReplaced', eventData);
        break;
    }

    // Evento general para cualquier cambio
    this.io.emit('parkingCellChange', eventData);
  }

  handleUserChange(change) {
    const { operationType, fullDocument, documentKey } = change;
    
    const eventData = {
      operationType,
      id: documentKey._id.toString(),
      timestamp: new Date().toISOString()
    };

    if (fullDocument) {
      eventData.data = {
        id: fullDocument._id.toString(),
        username: fullDocument.username,
        email: fullDocument.email,
        name: fullDocument.name,
        lastName: fullDocument.lastName,
        role: fullDocument.role,
        permissions: fullDocument.permissions || [],
        isActive: fullDocument.isActive !== undefined ? fullDocument.isActive : true,
        createdAt: fullDocument.createdDate,
        updatedAt: fullDocument.lastModifiedDate
      };
    } else {
      console.warn('⚠️ Change Stream: fullDocument no disponible para', operationType, documentKey._id);
      // Para deletes, no hay fullDocument, lo cual es esperado
      if (operationType !== 'delete') {
        console.warn('⚠️ Para operación', operationType, 'se esperaba fullDocument');
      }
    }

    // Emitir evento genérico
    this.io.emit('userChange', eventData);

    // Emitir eventos específicos según el tipo de operación
    switch (operationType) {
      case 'insert':
        console.log('📡 Change Stream: Usuario creado', documentKey._id);
        if (eventData.data) {
          this.io.emit('userCreated', eventData);
          this.io.emit('userStatsUpdated', { timestamp: new Date().toISOString() });
        }
        break;
      case 'update':
      case 'replace':
        console.log('📡 Change Stream: Usuario actualizado', documentKey._id);
        if (eventData.data) {
          this.io.emit('userUpdated', eventData);
          this.io.emit('userStatsUpdated', { timestamp: new Date().toISOString() });
        }
        break;
      case 'delete':
        console.log('📡 Change Stream: Usuario eliminado', documentKey._id);
        this.io.emit('userDeleted', { id: eventData.id, timestamp: eventData.timestamp });
        this.io.emit('userStatsUpdated', { timestamp: new Date().toISOString() });
        break;
    }
  }

  handleRecommendationChange(change) {
    const { operationType, fullDocument, documentKey } = change;
    
    const eventData = {
      operationType,
      id: documentKey._id.toString(),
      timestamp: new Date().toISOString()
    };

    if (fullDocument) {
      eventData.data = {
        id: fullDocument._id.toString(),
        message: fullDocument.message,
        priority: fullDocument.priority,
        type: fullDocument.type,
        isActive: fullDocument.isActive
      };
    }

    this.io.emit('recommendationChange', eventData);
  }

  async stopChangeStreams() {
    try {
      for (const [name, changeStream] of this.changeStreams) {
        await changeStream.close();
        console.log(`✅ Change Stream ${name} cerrado`);
      }
      this.changeStreams.clear();
    } catch (error) {
      console.error('❌ Error cerrando Change Streams:', error);
      throw error;
    }
  }

  // ⚡ REGLA: NO polling mode - Eliminado según regla de negocio
  // El sistema SOLO funciona con Change Streams (MongoDB Replica Set)
  // Si MongoDB no soporta Change Streams, el sistema debe fallar explícitamente

  getChangeStreamStatus() {
    const status = {};
    for (const [name, changeStream] of this.changeStreams) {
      status[name] = {
        isOpen: changeStream.closed === false,
        readyState: changeStream.readyState
      };
    }
    return status;
  }
}

// Crear instancia singleton
const changeStreamService = new ChangeStreamService();

module.exports = changeStreamService;
