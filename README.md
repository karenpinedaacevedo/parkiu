# 🚗 Parkiu Backend API

Sistema backend profesional para gestión inteligente de estacionamientos con arquitectura CQRS, WebSocket real-time, autenticación JWT y documentación OpenAPI completa.

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0+-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socket.io)](https://socket.io/)
[![Jest](https://img.shields.io/badge/Jest-29+-C21325?logo=jest&logoColor=white)](https://jestjs.io/)
[![Swagger](https://img.shields.io/badge/Swagger-OpenAPI%203.0-85EA2D?logo=swagger&logoColor=black)](https://swagger.io/)
[![Test Coverage](https://img.shields.io/badge/coverage-70%25-brightgreen)](https://github.com/hypadilla/parkiu)

---

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Stack Tecnológico](#️-stack-tecnológico)
- [Arquitectura](#️-arquitectura)
- [Instalación](#-instalación)
- [Configuración](#️-configuración)
- [Scripts Disponibles](#-scripts-disponibles)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Módulos y Endpoints](#-módulos-y-endpoints)
- [Documentación API](#-documentación-api)
- [Sistema Real-time](#-sistema-real-time)
- [Autenticación](#-autenticación)
- [Base de Datos](#️-base-de-datos)
- [Testing](#-testing)
- [Deploy en Producción](#-deploy-en-producción)
- [Métricas del Proyecto](#-métricas-del-proyecto)

---

## ✨ Características

### 🎯 Core Features

- ✅ **API REST completa** - 321+ endpoints documentados con OpenAPI 3.0
- ✅ **Autenticación JWT** - Access tokens + Refresh tokens con blacklist
- ✅ **Sistema de Permisos** - 30+ permisos granulares basados en roles
- ✅ **WebSocket Real-time** - Socket.IO con Change Streams de MongoDB
- ✅ **Gestión de Usuarios** - CRUD completo con roles y auditoría
- ✅ **Sistema de Reservas** - Crear, editar, cancelar con validaciones
- ✅ **Gestión de Parking** - Estado en tiempo real de celdas
- ✅ **Reportes Avanzados** - Analytics, KPIs, exportación (CSV/Excel/PDF)
- ✅ **Sistema de Alertas** - Predicciones y recomendaciones con ML
- ✅ **Auditoría Completa** - Logs de todas las acciones del sistema
- ✅ **Dispositivos IoT** - Integración con cámaras y sensores
- ✅ **Health Checks** - Monitoreo del estado del sistema

### 🚀 Características Técnicas

- ✅ **Arquitectura CQRS** - Separación de Commands y Queries
- ✅ **Clean Architecture** - Capas bien definidas y desacopladas
- ✅ **Hexagonal Architecture** - Puertos y adaptadores
- ✅ **Repository Pattern** - Abstracción de acceso a datos
- ✅ **Domain-Driven Design** - Entidades de negocio
- ✅ **Change Streams** - Actualizaciones en tiempo real con MongoDB
- ✅ **Rate Limiting** - Protección contra abuso en endpoints sensibles
- ✅ **Error Handling** - Sistema robusto de manejo de errores
- ✅ **Validaciones** - Middleware de validación en todas las rutas
- ✅ **Swagger UI** - Documentación interactiva completa
- ✅ **Testing** - 70% coverage con Jest

---

## 🛠️ Stack Tecnológico

### Framework & Core
- **Node.js 20+** - Runtime JavaScript del lado del servidor
- **Express.js 4.21** - Framework web minimalista y flexible
- **MongoDB 6.0+** - Base de datos NoSQL con replica set
- **Mongoose 8+** - ODM para MongoDB

### Real-time & WebSocket
- **Socket.IO 4.8** - Motor de WebSocket bidireccional
- **MongoDB Change Streams** - Eventos de base de datos en tiempo real

### Autenticación & Seguridad
- **jsonwebtoken** - Generación y verificación de JWT
- **bcryptjs** - Hashing de contraseñas
- **express-rate-limit** - Rate limiting para APIs
- **helmet** - Seguridad HTTP headers
- **cors** - Control de acceso CORS

### Documentación
- **Swagger JSDoc** - Generación de documentación OpenAPI
- **Swagger UI Express** - Interfaz interactiva de documentación

### Testing
- **Jest 29+** - Framework de testing
- **Supertest** - Testing de APIs HTTP

### Utils & Tools
- **Winston** - Sistema de logging profesional
- **nodemailer** - Envío de emails
- **date-fns** - Manipulación de fechas

---

## 🏗️ Arquitectura

### Patrón de Diseño: Clean Architecture + CQRS

```
src/
├── adapters/                   # Capa de adaptadores (interfaces externas)
│   ├── controllers/           # Controladores REST (solo coordinación)
│   ├── routes/                # Definición de rutas Express
│   └── middlewares/           # Middlewares de Express
│       ├── auth/             # Autenticación y permisos
│       ├── validation/       # Validaciones
│       └── rateLimit/        # Rate limiting
│
├── core/                      # Capa de dominio (lógica de negocio)
│   ├── services/             
│   │   └── features/         # Módulos de dominio (CQRS)
│   │       ├── users/
│   │       │   ├── commands/ # Operaciones de escritura
│   │       │   │   ├── createUser/
│   │       │   │   │   ├── createUserCommand.js
│   │       │   │   │   └── createUserHandler.js
│   │       │   │   └── updateUser/
│   │       │   └── queries/  # Operaciones de lectura
│   │       │       ├── getAllUsers/
│   │       │       │   ├── getAllUsersQuery.js
│   │       │       │   └── getAllUsersHandler.js
│   │       │       └── getUserById/
│   │       ├── roles/
│   │       ├── permissions/
│   │       ├── reservations/
│   │       ├── parking/
│   │       ├── devices/
│   │       ├── reports/
│   │       ├── alerts/
│   │       └── audit/
│   ├── usecases/             # Casos de uso complejos
│   └── utils/                # Utilidades del dominio
│
├── infrastructure/            # Capa de infraestructura
│   ├── database/
│   │   ├── models/           # Modelos de Mongoose
│   │   └── mongoService.js   # Servicio de conexión
│   ├── repositories/         # Implementación de repositorios
│   │   ├── userRepository.js
│   │   ├── roleRepository.js
│   │   └── ...
│   └── websocket/            # WebSocket y Change Streams
│       ├── socketService.js
│       ├── changeStreamService.js
│       └── realtimeEvents.js
│
├── docs/                      # Documentación Swagger/OpenAPI
│   ├── swagger.js            # Configuración principal
│   ├── authDocs.js           # Docs de autenticación
│   ├── userDocs.js           # Docs de usuarios
│   └── ...
│
└── config/                    # Configuración global
    ├── permissions.js        # Definición de permisos
    └── constants.js          # Constantes del sistema
```

### Principios Arquitectónicos

1. **CQRS (Command Query Responsibility Segregation)**
   - Commands: Operaciones de escritura (Create, Update, Delete)
   - Queries: Operaciones de lectura (Get, GetAll, GetById)
   - Handlers: Lógica de negocio encapsulada

2. **Clean Architecture**
   - Independencia de frameworks
   - Independencia de la UI
   - Independencia de la base de datos
   - Testeable

3. **Repository Pattern**
   - Abstracción de acceso a datos
   - Cambio de base de datos sin afectar dominio
   - Facilita el testing

4. **Dependency Injection**
   - Inyección de dependencias en constructores
   - Fácil de mockear en tests
   - Bajo acoplamiento

---

## 📦 Instalación

### Requisitos Previos

- **Node.js 20+** (recomendado: 20.x LTS)
- **npm 10+**
- **MongoDB 6.0+** (local o MongoDB Atlas)
- **Git**

### Instalación Local

```bash
# Clonar el repositorio
git clone https://github.com/hypadilla/parkiu.git
cd parkiu/parkiu_backend

# Instalar dependencias (usando registry oficial)
npm install --registry https://registry.npmjs.org/

# Copiar archivo de entorno
cp .env.example .env

# Configurar variables de entorno (ver sección Configuración)
nano .env

# Iniciar MongoDB (si es local)
# Opción 1: Docker
docker run -d -p 27017:27017 --name mongodb mongo:6

# Opción 2: MongoDB instalado localmente
mongod

# Ejecutar migraciones iniciales (roles, permisos)
npm run migrate

# Iniciar en desarrollo
npm run dev
```

La API estará disponible en `http://localhost:4000`

---

## ⚙️ Configuración

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

#### Desarrollo (`.env` o `.env.development`)

```env
# ==================================
# CONFIGURACIÓN GENERAL
# ==================================
NODE_ENV=development
PORT=4000

# ==================================
# BASE DE DATOS
# ==================================
# MongoDB local (standalone - sin transacciones)
MONGODB_URI=mongodb://localhost:27017/parkiu

# O MongoDB Atlas (con replica set - con transacciones)
# MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/parkiu?retryWrites=true&w=majority

# ==================================
# JWT Y AUTENTICACIÓN
# ==================================
JWT_SECRET=tu-jwt-secret-desarrollo-cambiar-en-produccion
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# ==================================
# CORS
# ==================================
# URLs permitidas para CORS (separadas por comas)
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:5173

# ==================================
# FRONTEND URL
# ==================================
FRONTEND_URL=http://localhost:3001

# ==================================
# EMAIL (OPCIONAL - para recovery password)
# ==================================
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu-email@gmail.com
EMAIL_PASSWORD=tu-app-password
EMAIL_FROM=Parkiu <noreply@parkiu.com>

# ==================================
# LOGGING
# ==================================
LOG_LEVEL=debug
```

#### Producción (`.env.production`)

```env
NODE_ENV=production
PORT=4000

# MongoDB Atlas con replica set (obligatorio para transacciones)
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/parkiu?retryWrites=true&w=majority

# JWT Secret SEGURO (generar con: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=aqui-tu-jwt-secret-super-seguro-generado-con-crypto
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# URLs de producción
CORS_ORIGINS=https://parkiu.com,https://app.parkiu.com
FRONTEND_URL=https://app.parkiu.com

# Email configurado
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=noreply@parkiu.com
EMAIL_PASSWORD=tu-app-password-real
EMAIL_FROM=Parkiu <noreply@parkiu.com>

LOG_LEVEL=info
```

### Generar JWT Secret Seguro

```bash
# En Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## 🚀 Scripts Disponibles

```bash
# Desarrollo (con nodemon auto-reload)
npm run dev

# Producción
npm start

# Testing
npm test                    # Ejecutar todos los tests
npm run test:unit          # Solo tests unitarios
npm run test:integration   # Solo tests de integración
npm run test:coverage      # Tests con reporte de cobertura

# Migraciones
npm run migrate            # Crear roles y permisos iniciales

# Linting (si está configurado)
npm run lint
npm run lint:fix
```

### Comandos Útiles

```bash
# Limpiar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install --registry https://registry.npmjs.org/

# Ver logs en tiempo real
tail -f logs/combined.log

# Verificar conectividad con MongoDB
npm run test:connection

# Ver coverage en navegador
npm run test:coverage
open coverage/index.html
```

---

## 📁 Estructura del Proyecto

### Organización por Capas

```
parkiu_backend/
├── src/
│   ├── adapters/              # Capa de adaptadores
│   │   ├── controllers/      # 22 controllers (CQRS)
│   │   ├── routes/           # 23 módulos de rutas
│   │   └── middlewares/      # Validación, auth, rate limit
│   │
│   ├── core/                  # Capa de dominio
│   │   ├── services/
│   │   │   └── features/     # 12 features principales
│   │   │       ├── users/
│   │   │       ├── roles/
│   │   │       ├── permissions/
│   │   │       ├── reservations/
│   │   │       ├── parking/
│   │   │       ├── devices/
│   │   │       ├── reports/
│   │   │       ├── alerts/
│   │   │       ├── analytics/
│   │   │       ├── audit/
│   │   │       ├── auth/
│   │   │       └── ...
│   │   ├── usecases/         # Casos de uso complejos
│   │   └── utils/            # Utilidades del dominio
│   │
│   ├── infrastructure/        # Capa de infraestructura
│   │   ├── database/
│   │   │   ├── models/       # 15+ modelos Mongoose
│   │   │   └── mongoService.js
│   │   ├── repositories/     # 15+ repositories
│   │   └── websocket/        # WebSocket & Change Streams
│   │
│   ├── docs/                  # Documentación OpenAPI
│   │   ├── swagger.js        # Configuración principal
│   │   └── *Docs.js          # 12 archivos de docs por módulo
│   │
│   ├── config/                # Configuración
│   │   ├── permissions.js    # 30+ permisos definidos
│   │   └── constants.js
│   │
│   └── index.js               # Entry point
│
├── tests/                     # Tests (70% coverage)
│   ├── unit/                 # Tests unitarios
│   │   ├── commands/
│   │   ├── queries/
│   │   ├── repositories/
│   │   └── mappers/
│   └── integration/          # Tests de integración
│       ├── auth.test.js
│       ├── users.test.js
│       └── ...
│
├── scripts/                   # Scripts de utilidad
│   └── migrate.js            # Migración inicial
│
├── logs/                      # Logs de Winston
├── coverage/                  # Reporte de coverage
├── .env.example              # Ejemplo de variables
├── .env.development.example
├── .env.production.example
├── Dockerfile                # Docker configuration
├── railway.json              # Railway deployment config
├── jest.config.js            # Configuración de Jest
└── package.json              # Dependencias y scripts
```

---

## 🔗 Módulos y Endpoints

### Resumen de Endpoints

| Módulo | Endpoints | Estado | Descripción |
|--------|-----------|--------|-------------|
| **Auth** | 5 | ✅ | Autenticación JWT, login, logout, refresh |
| **Users** | 13 | ✅ | CRUD completo, permisos, exportación |
| **Roles** | 8 | ✅ | Gestión de roles y permisos |
| **Permissions** | 13 | ✅ | Sistema de permisos granulares + cache |
| **Reservations** | 16 | ✅ | Crear, editar, cancelar, historial |
| **Parking** | 11 | ✅ | Estado de celdas, recomendaciones |
| **Devices** | 11 | ✅ | Cámaras, sensores, tránsito IoT |
| **Reports** | 19 | ✅ | KPIs, analytics, exportación |
| **Alerts** | 12 | ✅ | Alertas, predicciones, configuración |
| **Analytics** | 13 | ✅ | Métricas avanzadas, comparaciones |
| **Audit** | 6 | ✅ | Logs de auditoría, exportación |
| **Health** | 2 | ✅ | Health checks para monitoreo |
| **Color Config** | 3 | ✅ | Configuración de colores |
| **Password Reset** | 3 | ✅ | Recuperación de contraseña |
| **Layout** | 5 | ✅ | Distribución del parqueadero |
| **Otros** | + | ✅ | Mobile, public, API info |

**Total: ~321 endpoints documentados**

### Ejemplos de Endpoints Principales

#### Autenticación
```http
POST   /api/auth/login          # Iniciar sesión
POST   /api/auth/logout         # Cerrar sesión
POST   /api/auth/refresh        # Refrescar token
POST   /api/auth/verify-token   # Verificar token
GET    /api/auth/me             # Usuario autenticado
```

#### Usuarios
```http
GET    /api/users               # Listar con filtros y paginación
POST   /api/users               # Crear usuario
GET    /api/users/stats         # Estadísticas
GET    /api/user/:id            # Obtener por ID
PUT    /api/user/:id            # Actualizar
DELETE /api/user/:id            # Eliminar
PATCH  /api/user/:id/toggle-status  # Activar/Desactivar
```

#### Reservas
```http
GET    /api/reservations        # Listar con filtros
POST   /api/reservations        # Crear reserva
GET    /api/reservations/:id    # Obtener por ID
PUT    /api/reservations/:id    # Actualizar
DELETE /api/reservations/:id    # Cancelar
GET    /api/reservations/stats  # Estadísticas
```

#### Parking
```http
GET    /api/parking             # Estado completo
GET    /api/parking/stats       # Estadísticas
GET    /api/parking/cells       # Todas las celdas
PUT    /api/parking/cells/:id/status  # Actualizar estado
POST   /api/parking/cells/bulk-status # Actualización masiva
```

#### Reportes
```http
GET    /api/reports/kpis        # KPIs del sistema
GET    /api/reports/ocupacion/dia     # Ocupación por día
GET    /api/reports/analisis-avanzado # Análisis avanzado
POST   /api/reports/exportar    # Exportar datos
```

---

## 📚 Documentación API

### Swagger UI (Documentación Interactiva)

La documentación completa e interactiva está disponible en:

- **Local**: http://localhost:4000/api-docs
- **Producción**: https://tu-dominio.railway.app/api-docs

### Características de la Documentación

✅ **22 módulos completamente documentados** (96% del sistema)
✅ **~321 endpoints** con ejemplos completos
✅ **~80 schemas** de datos definidos
✅ **Autenticación JWT** integrada para testing
✅ **Ejemplos de request/response** para cada endpoint
✅ **Códigos de error** detallados
✅ **CQRS documentado** (Commands, Queries, Handlers)
✅ **Permisos requeridos** por endpoint
✅ **Validaciones** documentadas

### Módulos Documentados

1. **Auth** - Sistema de autenticación JWT
2. **Users** - Gestión completa de usuarios
3. **Roles** - Sistema de roles y permisos
4. **Permissions** - Gestión de permisos granulares
5. **Reservations** - Sistema de reservas
6. **Parking** - Gestión de estacionamiento
7. **Devices** - Dispositivos IoT
8. **Reports** - Reportes y KPIs
9. **Alerts** - Alertas y predicciones
10. **Analytics** - Analytics avanzados
11. **Audit** - Sistema de auditoría
12. **Health** - Health checks

### Formato OpenAPI 3.0

```yaml
openapi: 3.0.0
info:
  title: Parking API
  version: 1.0.0
  description: API completa para gestión de parqueaderos
servers:
  - url: http://localhost:4000
    description: Desarrollo local
  - url: https://parkiu-backend.railway.app
    description: Producción
```

---

## 🔄 Sistema Real-time

### Arquitectura WebSocket

El sistema utiliza **Socket.IO** con **MongoDB Change Streams** para actualizaciones en tiempo real:

```javascript
// Inicialización del servidor WebSocket
const io = require('socket.io')(server, {
  cors: {
    origin: process.env.CORS_ORIGINS.split(','),
    methods: ['GET', 'POST']
  }
});

// Change Streams de MongoDB (solo con replica set)
const changeStream = User.watch();
changeStream.on('change', (change) => {
  io.emit('userUpdated', change.fullDocument);
});
```

### Eventos WebSocket Disponibles

#### Usuarios
- `userCreated` - Nuevo usuario creado
- `userUpdated` - Usuario actualizado
- `userDeleted` - Usuario eliminado
- `userStatsUpdated` - Estadísticas actualizadas

#### Roles y Permisos
- `roleCreated`, `roleUpdated`, `roleDeleted`
- `permissionUpdated`

#### Reservas
- `reservationCreated` - Nueva reserva
- `reservationUpdated` - Reserva modificada
- `reservationCancelled` - Reserva cancelada

#### Parking
- `parkingCellUpdated` - Estado de celda actualizado
- `parkingCellStatusChanged` - Cambio de estado
- `statisticsUpdated` - Estadísticas actualizadas

#### Dispositivos
- `transitUpdate` - Actualización de tránsito (entrada/salida)
- `deviceStatusChanged` - Cambio de estado de dispositivo

#### Alertas
- `alertCreated` - Nueva alerta
- `alertResolved` - Alerta resuelta

### Modos de Real-time

1. **Change Streams** (Producción con MongoDB Atlas)
   - MongoDB con replica set
   - Eventos en tiempo real de la BD
   - 0% overhead de polling

2. **Polling Mode** (Desarrollo local)
   - MongoDB standalone (sin replica set)
   - Fallback automático
   - Actualizaciones cada 5 segundos

---

## 🔐 Autenticación

### Sistema JWT (JSON Web Tokens)

#### Flow de Autenticación

```
1. Usuario envía credenciales → POST /api/auth/login
2. Backend valida y genera tokens:
   - Access Token (1 hora)
   - Refresh Token (7 días)
3. Cliente guarda tokens en localStorage
4. Cliente incluye Access Token en headers:
   Authorization: Bearer <access-token>
5. Cuando Access Token expira:
   - Cliente usa Refresh Token → POST /api/auth/refresh
   - Backend genera nuevo Access Token
6. Al logout:
   - Tokens van a blacklist
```

#### Estructura del Token

```json
{
  "id": "507f1f77bcf86cd799439011",
  "username": "admin",
  "email": "admin@parkiu.com",
  "role": "ADMIN",
  "permissions": ["CAN_VIEW_USERS", "CAN_CREATE_USERS", "..."],
  "iat": 1730745600,
  "exp": 1730749200
}
```

### Sistema de Permisos

#### 30+ Permisos Granulares

**Usuarios:**
- `CAN_VIEW_USERS`
- `CAN_CREATE_USERS`
- `CAN_UPDATE_USERS`
- `CAN_DELETE_USERS`
- `CAN_TOGGLE_USER_STATUS`
- `CAN_CHANGE_USER_PERMISSIONS`

**Roles:**
- `CAN_VIEW_ROLES`
- `CAN_CREATE_ROLES`
- `CAN_UPDATE_ROLES`
- `CAN_DELETE_ROLES`

**Parking:**
- `CAN_VIEW_PARKING_CELLS`
- `CAN_UPDATE_PARKING_CELLS`
- `CAN_BULK_UPDATE_PARKING_CELLS`
- `CAN_MANAGE_CELLS`

**Reservas:**
- `CAN_VIEW_RESERVATIONS`
- `CAN_CREATE_RESERVATIONS`
- `CAN_CANCEL_RESERVATIONS`

**Reportes:**
- `CAN_VIEW_REPORTS`
- `CAN_VIEW_ANALYTICS`
- `CAN_EXPORT_REPORTS`
- `CAN_VIEW_RECOMMENDATIONS`

**Sistema:**
- `CAN_MANAGE_SYSTEM`
- `CAN_VIEW_DASHBOARD`

#### Middleware de Permisos

```javascript
// En las rutas
router.post('/users',
  authMiddleware(authService, tokenBlacklist),
  requirePermission(PERMISSIONS.CAN_CREATE_USERS),
  (req, res) => userController.createUser(req, res)
);
```

### Rate Limiting

Endpoints sensibles tienen rate limiting:

```javascript
// Login: 5 intentos por 15 minutos
// Refresh Token: 5 intentos por 15 minutos
// Password Reset: 3 intentos por hora
```

---

## 🗄️ Base de Datos

### MongoDB con Mongoose

#### Modelos Principales

```
models/
├── User.js              # Usuarios del sistema
├── Role.js              # Roles con permisos
├── Permission.js        # Permisos granulares
├── Reservation.js       # Reservas de parqueo
├── ParkingCell.js       # Celdas de estacionamiento
├── ParkingLayout.js     # Distribución del parqueadero
├── Device.js            # Dispositivos IoT (cámaras, sensores)
├── Transit.js           # Registro de entrada/salida
├── Alert.js             # Alertas del sistema
├── AuditLog.js          # Logs de auditoría
├── DailyStats.js        # Estadísticas diarias (histórico)
├── ReportConfiguration.js  # Configuración de reportes
├── ColorConfiguration.js   # Configuración de colores
├── PasswordResetToken.js   # Tokens de recuperación
└── HistoricalRecord.js     # Registros históricos
```

#### Índices Optimizados

```javascript
// Ejemplo: User model
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
```

### MongoDB Change Streams

**Solo disponible con replica set (producción):**

```javascript
// Detección automática
if (mongoService.supportsTransactions()) {
  // Usar Change Streams
  changeStreamService.initialize();
} else {
  // Fallback a polling
  console.warn('MongoDB standalone: usando polling mode');
}
```

### Transacciones

**Operaciones atómicas en producción:**

```javascript
// Con replica set
const session = await mongoose.startSession();
session.startTransaction();
try {
  await Reservation.create([data], { session });
  await ParkingCell.update(cellId, { state: 'ocupado' }, { session });
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
}
```

---

## 🧪 Testing

### Cobertura Actual

```
Test Suites: 45 passed, 45 total
Tests:       250+ passed, 250+ total
Coverage:    70%+
```

| Métrica | Cobertura |
|---------|-----------|
| **Statements** | 70%+ |
| **Branches** | 65%+ |
| **Functions** | 75%+ |
| **Lines** | 70%+ |

### Estructura de Tests

```
tests/
├── unit/                    # Tests unitarios (aislados)
│   ├── commands/           # Tests de commands CQRS
│   │   ├── createUserCommand.test.js
│   │   └── updateUserCommand.test.js
│   ├── queries/            # Tests de queries CQRS
│   │   ├── getAllUsersQuery.test.js
│   │   └── getUserByIdQuery.test.js
│   ├── repositories/       # Tests de repositories
│   │   ├── userRepository.test.js
│   │   └── roleRepository.test.js
│   └── mappers/            # Tests de mappers
│       └── userMapper.test.js
│
└── integration/             # Tests de integración (E2E)
    ├── auth.test.js        # Login, logout, refresh
    ├── users.test.js       # CRUD de usuarios
    ├── roles.test.js       # CRUD de roles
    ├── reservations.test.js
    ├── parking.test.js
    └── dashboard.test.js
```

### Ejecutar Tests

```bash
# Todos los tests
npm test

# Solo unitarios
npm run test:unit

# Solo integración
npm run test:integration

# Con cobertura
npm run test:coverage

# Watch mode
npm test -- --watch

# Test específico
npm test -- userController.test.js
```

### Configuración de Jest

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/core/**/*.js',
    'src/infrastructure/repositories/**/*.js',
    'src/adapters/controllers/**/*.js'
  ],
  testTimeout: 30000,
  projects: [
    {
      displayName: 'unit',
      testMatch: ['**/tests/unit/**/*.test.js'],
      testTimeout: 10000
    },
    {
      displayName: 'integration',
      testMatch: ['**/tests/integration/**/*.test.js'],
      testTimeout: 30000
    }
  ]
};
```

---

## 🚀 Deploy en Producción

### Railway (Recomendado)

#### Paso 1: Preparar Repositorio

```bash
# Asegurar que .env no esté en git
echo ".env" >> .gitignore

# Commit y push
git add .
git commit -m "chore: preparar para deploy en Railway"
git push origin master
```

#### Paso 2: Configurar en Railway

1. **Crear cuenta** en [Railway.app](https://railway.app/)
2. **New Project** → Deploy from GitHub
3. **Seleccionar** repositorio `parkiu_backend`
4. **Variables de entorno** (Settings → Variables):

```env
NODE_ENV=production
PORT=4000
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/parkiu
JWT_SECRET=<generar-con-crypto-randomBytes>
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGINS=https://tu-frontend.vercel.app
FRONTEND_URL=https://tu-frontend.vercel.app
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=noreply@parkiu.com
EMAIL_PASSWORD=<app-password>
LOG_LEVEL=info
```

5. **Deploy automático** al push a `master`

#### Paso 3: MongoDB Atlas (Replica Set)

1. Crear cluster en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. **Database Access**: Crear usuario
3. **Network Access**: Permitir Railway IPs (0.0.0.0/0 para desarrollo)
4. **Connect**: Copiar connection string
5. Configurar en Railway como `MONGODB_URI`

#### Paso 4: Configurar Dominio (Opcional)

- **Settings** → **Domains** → **Generate Domain**
- O usar dominio personalizado

### Docker

```bash
# Build imagen
docker build -t parkiu-backend .

# Ejecutar contenedor
docker run -d \
  -p 4000:4000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/parkiu \
  -e JWT_SECRET=tu-secret \
  -e NODE_ENV=production \
  --name parkiu-backend \
  parkiu-backend

# Ver logs
docker logs -f parkiu-backend
```

### Health Checks

**Endpoints para monitoreo:**

```http
GET /api/health           # Health check básico
GET /api/health/detailed  # Health check completo
```

**Respuesta:**

```json
{
  "status": "healthy",
  "timestamp": "2025-11-04T10:30:00.000Z",
  "service": "parkiu-backend",
  "version": "1.0.0",
  "database": {
    "connected": true,
    "status": "connected"
  },
  "transactions": {
    "enabled": true,
    "mode": "replica-set"
  },
  "websocket": {
    "mode": "changeStreams"
  }
}
```

---

## 📊 Métricas del Proyecto

| Métrica | Valor |
|---------|-------|
| **Total de endpoints** | 321+ |
| **Módulos documentados** | 22/23 (96%) |
| **Schemas OpenAPI** | ~80 |
| **Líneas de código** | ~30,000 |
| **Test coverage** | 70%+ |
| **Controllers** | 22 |
| **Repositories** | 15+ |
| **Modelos MongoDB** | 15 |
| **Permisos definidos** | 30+ |
| **Eventos WebSocket** | 20+ |
| **Middlewares** | 10+ |

### Arquitectura en Números

- **Clean Architecture**: 3 capas (adapters, core, infrastructure)
- **CQRS**: 100% de comandos y queries separados
- **Handlers**: 150+ handlers (commands + queries)
- **Use Cases**: 20+ casos de uso complejos

---

## 🎓 Conceptos Demostrados

### Patrones de Diseño

1. **CQRS** - Command Query Responsibility Segregation
2. **Repository Pattern** - Abstracción de acceso a datos
3. **Dependency Injection** - Inversión de dependencias
4. **Factory Pattern** - Creación de objetos
5. **Observer Pattern** - WebSocket pub/sub
6. **Singleton Pattern** - Servicios compartidos

### Arquitectura de Software

1. **Clean Architecture** - Capas independientes
2. **Hexagonal Architecture** - Puertos y adaptadores
3. **Domain-Driven Design** - Entidades de negocio
4. **Event-Driven Architecture** - Eventos asíncronos

### Buenas Prácticas

1. **Separation of Concerns** - Cada módulo con responsabilidad única
2. **DRY** - Don't Repeat Yourself
3. **SOLID** - Principios de OOP
4. **Type Safety** - Validación de datos con Mongoose schemas
5. **Error Handling** - Sistema robusto de manejo de errores
6. **Testing** - TDD con 70%+ coverage
7. **Documentation** - OpenAPI 3.0 completo
8. **Security** - JWT, CORS, Rate Limiting, Helmet
9. **Logging** - Winston con niveles apropiados
10. **Real-time** - WebSocket con Change Streams

---

## 🤝 Contribuciones

Este proyecto fue desarrollado como parte de un **proyecto universitario**.

### Autor

- **Harold Padilla** - Desarrollo Full Stack

### Institución

- **IU Tecnológico de Antioquia**
- Ingeniería de Software
- Año: 2025

---

## 📄 Licencia

Este proyecto es de uso académico.

---

## 📞 Contacto y Soporte

Para preguntas, soporte o colaboraciones:

- 📧 **Email**: [hypadilla@gmail.com](mailto:hypadilla@gmail.com)
- 📱 **Teléfono**: +57 312 690 6788
- 🔗 **GitHub**: [@hypadilla](https://github.com/hypadilla)
- 💼 **LinkedIn**: [Harold Padilla](https://www.linkedin.com/in/hypadilla/)

### Documentación

- **Swagger UI**: http://localhost:4000/api-docs (desarrollo)
- **API Docs**: Ver carpeta `/src/docs`
- **Reglas del Proyecto**: Ver `.cursor/rules/REGLAS.mdc`

---

## 🙏 Agradecimientos

Gracias a:
- **IU Tecnológico de Antioquia** por el apoyo académico
- **Comunidad Open Source** por las herramientas increíbles
- **Node.js, MongoDB, Socket.IO** por la tecnología robusta

---

**⭐ Si este proyecto te fue útil, considera darle una estrella en GitHub!**

**🚗 Desarrollado con ❤️ para la gestión inteligente de parqueaderos**

---

<div align="center">

### 🔗 Links Útiles

[Documentación API](http://localhost:4000/api-docs) • [GitHub](https://github.com/hypadilla/parkiu) • [Frontend Repository](https://github.com/hypadilla/parkiu/tree/master/parkiu_frontend_next)

</div>
