require('dotenv').config();
const mongoose = require('mongoose');
const ColorConfiguration = require('../src/infrastructure/database/models/ColorConfiguration');

/**
 * Script para inicializar la configuración de colores por defecto
 * Ejecutar con: node scripts/seed-colors.js
 */
async function seedColors() {
  try {
    // Conectar a MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/parkiu';
    await mongoose.connect(mongoUri);
    console.log('✅ Conectado a MongoDB');

    // Verificar si ya existe una configuración
    const existingConfig = await ColorConfiguration.findOne({ name: 'default' });
    
    if (existingConfig) {
      console.log('⚠️  Ya existe una configuración de colores');
      console.log('ℹ️  Si deseas reemplazarla, elimínala primero de la base de datos');
      await mongoose.disconnect();
      return;
    }

    // Crear configuración por defecto
    const defaultConfig = new ColorConfiguration({
      name: 'default',
      isActive: true,
      colors: {
        disponible: {
          background: 'bg-green-100',
          border: 'border-green-500',
          text: 'text-green-700',
          hex: '#22c55e'
        },
        ocupada: {
          background: 'bg-red-100',
          border: 'border-red-500',
          text: 'text-red-700',
          hex: '#ef4444'
        },
        reservada: {
          background: 'bg-yellow-100',
          border: 'border-yellow-500',
          text: 'text-yellow-700',
          hex: '#eab308'
        },
        entrada: {
          background: 'bg-blue-100',
          border: 'border-blue-500',
          text: 'text-blue-700',
          hex: '#3b82f6'
        },
        salida: {
          background: 'bg-purple-100',
          border: 'border-purple-500',
          text: 'text-purple-700',
          hex: '#a855f7'
        },
        entradaSalida: {
          background: 'bg-amber-100',
          border: 'border-amber-500',
          text: 'text-amber-700',
          hex: '#f59e0b'
        },
        inhabilitada: {
          background: 'bg-gray-200',
          border: 'border-gray-400',
          text: 'text-gray-600',
          hex: '#9ca3af'
        },
        vacia: {
          background: 'bg-white',
          border: 'border-gray-300',
          text: 'text-gray-500',
          hex: '#ffffff'
        }
      }
    });

    await defaultConfig.save();
    
    console.log('✅ Configuración de colores creada exitosamente');
    console.log('📊 Detalles de la configuración:');
    console.log('   - Nombre:', defaultConfig.name);
    console.log('   - Estados configurados:', Object.keys(defaultConfig.colors).length);
    console.log('   - Activa:', defaultConfig.isActive ? 'Sí' : 'No');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Desconectado de MongoDB');
  }
}

// Ejecutar el seed
seedColors();


