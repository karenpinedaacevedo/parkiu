const mongoose = require('mongoose');
require('dotenv').config();

async function viewDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('\n✅ Conectado a:', mongoose.connection.name);
    console.log('═══════════════════════════════════════════════════════\n');
    
    const collections = await mongoose.connection.db.collections();
    
    for (const collection of collections) {
      const count = await collection.countDocuments();
      
      // Saltar colecciones del sistema o vacías
      if (collection.collectionName.startsWith('system.') || count === 0) {
        continue;
      }
      
      console.log(`📦 ${collection.collectionName.toUpperCase()} (${count} documentos)`);
      console.log('─'.repeat(55));
      
      const docs = await collection.find({}).limit(5).toArray();
      
      docs.forEach((doc, index) => {
        console.log(`\n  ${index + 1}. Documento ID: ${doc._id}`);
        
        // Mostrar campos principales
        Object.keys(doc).forEach(key => {
          if (key !== '_id' && key !== '__v') {
            let value = doc[key];
            
            // Formatear valores largos o complejos
            if (typeof value === 'object' && value !== null) {
              if (Array.isArray(value)) {
                value = `[${value.length} items]`;
              } else if (value instanceof Date) {
                value = value.toISOString();
              } else {
                value = JSON.stringify(value).substring(0, 50) + '...';
              }
            } else if (typeof value === 'string' && value.length > 50) {
              value = value.substring(0, 50) + '...';
            }
            
            console.log(`     ${key}: ${value}`);
          }
        });
      });
      
      if (count > 5) {
        console.log(`\n  ... y ${count - 5} documento(s) más`);
      }
      
      console.log('\n═══════════════════════════════════════════════════════\n');
    }
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

viewDatabase();
