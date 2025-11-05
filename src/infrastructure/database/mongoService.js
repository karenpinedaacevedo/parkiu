const mongoose = require('mongoose');

class MongoService {
  constructor() {
    this.isConnected = false;
  }

  async connect() {
    try {
      if (this.isConnected) {
        console.log('MongoDB ya está conectado');
        return;
      }

      const mongoUri = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://localhost:27017/parkiu';
      
      await mongoose.connect(mongoUri, {
        maxPoolSize: 10, // Mantener hasta 10 conexiones
        serverSelectionTimeoutMS: 5000, // Timeout después de 5s
        socketTimeoutMS: 45000, // Cerrar sockets después de 45s
        family: 4, // Usar IPv4, evita problemas de DNS con IPv6
        retryWrites: true,
        retryReads: true,
      });

      this.isConnected = true;
      console.log('✅ MongoDB conectado exitosamente');

      // Manejar eventos de conexión
      mongoose.connection.on('error', (err) => {
        console.error('❌ Error de MongoDB:', err);
        this.isConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        console.log('⚠️ MongoDB desconectado. Mongoose intentará reconectar automáticamente...');
        this.isConnected = false;
      });

      mongoose.connection.on('reconnected', () => {
        console.log('🔄 MongoDB reconectado exitosamente');
        this.isConnected = true;
      });

      mongoose.connection.on('connected', () => {
        console.log('🔗 MongoDB conectado');
        this.isConnected = true;
      });

    } catch (error) {
      console.error('❌ Error conectando a MongoDB:', error);
      this.isConnected = false;
      throw error;
    }
  }

  async disconnect() {
    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('🔌 MongoDB desconectado');
    } catch (error) {
      console.error('❌ Error desconectando MongoDB:', error);
      throw error;
    }
  }

  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name
    };
  }

  // Método para obtener la instancia de mongoose (para Change Streams)
  getConnection() {
    return mongoose.connection;
  }

  /**
   * Crear una sesión para transacciones
   * @returns {Promise<mongoose.ClientSession>}
   */
  async startSession() {
    if (!this.isConnected) {
      throw new Error('MongoDB no está conectado. No se puede iniciar sesión.');
    }
    return await mongoose.startSession();
  }

  /**
   * Ejecutar operaciones dentro de una transacción
   * @param {Function} callback - Función que recibe la sesión y ejecuta operaciones
   * @returns {Promise<any>}
   */
  async withTransaction(callback) {
    const session = await this.startSession();
    
    try {
      // Iniciar transacción
      session.startTransaction();
      
      // Ejecutar operaciones del callback
      const result = await callback(session);
      
      // Commit si todo salió bien
      await session.commitTransaction();
      
      return result;
    } catch (error) {
      // Rollback si algo falló
      await session.abortTransaction();
      throw error;
    } finally {
      // Siempre cerrar la sesión
      session.endSession();
    }
  }

  /**
   * Verificar si MongoDB soporta transacciones (replica set requerido)
   * @returns {boolean}
   */
  supportsTransactions() {
    // Las transacciones solo funcionan en replica sets o sharded clusters
    // En desarrollo local (standalone), no están disponibles
    const topology = mongoose.connection.db?.topology;
    return topology?.s?.description?.type === 'ReplicaSetWithPrimary' || 
           topology?.s?.description?.type === 'Sharded';
  }
}

// Crear instancia singleton
const mongoService = new MongoService();

module.exports = mongoService;
