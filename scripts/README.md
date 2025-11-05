# 🛠️ Scripts de Utilidad - Parkiu Backend

Scripts útiles para mantenimiento y configuración del sistema.

---

## 📋 Scripts Disponibles

### 1. **seed-colors.js** 🎨
Inicializa la configuración de colores por defecto del sistema.

**Uso:**
```bash
node scripts/seed-colors.js
```

**Cuándo usar:**
- Primera instalación del sistema
- Restaurar colores a valores por defecto
- Después de resetear la base de datos

**Lo que hace:**
- Crea la configuración de colores por defecto en MongoDB
- Incluye colores para: disponible, ocupada, reservada, inhabilitada, entrada, salida, etc.
- Es seguro ejecutarlo múltiples veces (no duplica registros)

---

### 2. **populate-daily-stats.js** 📊
Calcula y almacena estadísticas diarias históricas.

**Uso:**
```bash
# Poblar últimos 7 días
node scripts/populate-daily-stats.js 7

# Poblar últimos 30 días
node scripts/populate-daily-stats.js 30

# Sin parámetro: últimos 7 días
node scripts/populate-daily-stats.js
```

**Cuándo usar:**
- Después de implementar el sistema de estadísticas
- Para generar datos históricos
- Para corregir estadísticas faltantes

**Lo que hace:**
- Calcula ocupación promedio por día
- Calcula ingresos totales por día
- Cuenta reservas y cancelaciones
- Guarda todo en la colección `DailyStats`

**Nota:** El sistema genera estas estadísticas automáticamente cada día a las 00:05. Este script es solo para poblar datos históricos.

---

### 3. **view-database.js** 🔍
Muestra el estado actual de todas las colecciones en MongoDB.

**Uso:**
```bash
node scripts/view-database.js
```

**Cuándo usar:**
- Debugging de la base de datos
- Verificar qué colecciones existen
- Contar documentos en cada colección
- Auditoría rápida del sistema

**Lo que hace:**
- Se conecta a MongoDB
- Lista todas las colecciones
- Muestra cuántos documentos tiene cada una
- Muestra algunos documentos de ejemplo

---

## 🚀 Flujo de Configuración Inicial

Después de instalar el sistema por primera vez:

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar .env (copiar de .env.example)
cp .env.example .env

# 3. Iniciar MongoDB (si es local)
# mongod

# 4. Inicializar colores
node scripts/seed-colors.js

# 5. Iniciar el servidor
npm start

# 6. (Opcional) Poblar estadísticas históricas
node scripts/populate-daily-stats.js 30
```

---

## 📝 Notas Importantes

### Seguridad:
- Estos scripts requieren conexión a la base de datos
- Asegúrate de tener las variables de entorno configuradas en `.env`
- NO ejecutar scripts de limpieza en producción

### Requisitos:
- Node.js v14 o superior
- MongoDB corriendo (local o remoto)
- Variables de entorno configuradas (`MONGODB_URI`)

### Variables de Entorno Necesarias:
```env
MONGODB_URI=mongodb://localhost:27017/parkiu
NODE_ENV=development
```

---

## 🐛 Solución de Problemas

### Error: "Cannot connect to MongoDB"
- Verifica que MongoDB esté corriendo
- Verifica la variable `MONGODB_URI` en `.env`
- Verifica permisos de conexión

### Error: "Module not found"
- Ejecuta `npm install` desde la raíz del backend
- Verifica que estés en el directorio correcto

### Script no hace nada
- Verifica los logs en consola
- Algunos scripts son idempotentes (safe to run multiple times)
- Usa `view-database.js` para verificar el resultado

---

## 🗑️ Scripts Eliminados (Legacy)

Los siguientes scripts fueron parte del desarrollo inicial y ya NO son necesarios:

- ❌ `migrate-permissions-to-db.js` - Migración ya completada
- ❌ `migrate-to-mongodb.js` - Migración inicial ya hecha
- ❌ `normalizeUsers.js` - Normalización ya ejecutada
- ❌ `create-test-user.js` - Usar endpoint `/auth/register` en su lugar
- ❌ `test-reservation-endpoints.js` - Usar Swagger UI en su lugar
- ❌ `cleanDatabase.js` - Peligroso en producción
- ❌ `enhancedRealtimeDemo.js` - Real-time ya funciona en producción
- ❌ `seedRealtimeDemo.js` - No necesario
- ❌ `updateAdminPermissions.js` - Ya ejecutado

**Todos están en el historial de Git si necesitas recuperarlos.**

---

## 📚 Recursos Adicionales

- **Swagger UI**: http://localhost:4000/api-docs (endpoints documentados)
- **MongoDB Compass**: GUI para explorar la base de datos
- **Logs del Sistema**: `/logs/app.log` (si está configurado)

---

**¿Dudas?** Revisa la documentación principal en `README.md` del proyecto.
