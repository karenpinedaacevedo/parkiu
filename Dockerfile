# ===== ETAPA DE CONSTRUCCIÓN =====
FROM node:20.12.2-alpine AS builder

# Actualizar paquetes y aplicar parches de seguridad
RUN apk update && \
    apk upgrade && \
    apk add --no-cache bash && \
    rm -rf /var/cache/apk/*

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar todas las dependencias para construir
RUN npm ci

# Copiar código fuente
COPY . .

# Ejecutar tests (opcional, comentar si prefieres ejecutar tests en CI)
# RUN npm test

# ===== ETAPA DE PRODUCCIÓN =====
FROM node:20.12.2-alpine

# Actualizar paquetes y aplicar parches de seguridad
RUN apk update && \
    apk upgrade && \
    apk add --no-cache bash wget && \
    rm -rf /var/cache/apk/*

# Establecer variables de entorno
ENV NODE_ENV=production

# Crear usuario no-root para seguridad
RUN addgroup -g 1001 -S nodejs && \
    adduser -u 1001 -S nodejs -G nodejs -s /bin/bash

# Establecer directorio de trabajo
WORKDIR /app

# Copiar solo archivos necesarios desde la etapa de construcción
COPY --from=builder --chown=nodejs:nodejs /app/package*.json ./
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/index.js ./
COPY --from=builder --chown=nodejs:nodejs /app/src ./src

# Asegurarnos de que el directorio src/docs exista
RUN ls -la /app/src/docs || echo "Directorio docs no encontrado"

# Crear directorio para logs con permisos correctos
RUN mkdir -p logs && chown -R nodejs:nodejs logs

# Cambiar a usuario no-root
USER nodejs

# Verificación de salud
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s \
  CMD wget -q --spider http://localhost:${PORT:-3000}/api/health || exit 1

# Exponer puerto (Railway lo sobrescribirá con su propio puerto)
EXPOSE ${PORT:-3000}

# Comando para iniciar la aplicación
CMD ["node", "index.js"]
