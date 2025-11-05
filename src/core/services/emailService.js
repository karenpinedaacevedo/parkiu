const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

/**
 * Servicio de Email Simple con Nodemailer
 * 
 * CONFIGURACIÓN REQUERIDA EN .env:
 * 
 * EMAIL_HOST=smtp.gmail.com (o tu servidor SMTP)
 * EMAIL_PORT=587
 * EMAIL_USER=tu-email@gmail.com
 * EMAIL_PASS=tu-contraseña-de-aplicación
 * EMAIL_FROM=noreply@parkiu.com
 * FRONTEND_URL=http://localhost:3000
 * 
 * Para Gmail:
 * 1. Habilitar "2-Step Verification" en tu cuenta de Google
 * 2. Crear "App Password" en: https://myaccount.google.com/apppasswords
 * 3. Usar esa contraseña en EMAIL_PASS
 */

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  /**
   * Inicializar el transportador de Nodemailer
   */
  initializeTransporter() {
    // Verificar si hay configuración de email
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      logger.warn('⚠️  Configuración de email no encontrada. Los emails no se enviarán.');
      logger.info('📧 Para habilitar emails, configura EMAIL_USER y EMAIL_PASS en .env');
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false, // true para puerto 465, false para otros puertos
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      logger.info('✅ Servicio de email inicializado correctamente');
    } catch (error) {
      logger.error('❌ Error inicializando servicio de email:', error);
    }
  }

  /**
   * Verificar conexión con el servidor SMTP
   */
  async verifyConnection() {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      logger.info('✅ Conexión con servidor de email verificada');
      return true;
    } catch (error) {
      logger.error('❌ Error verificando conexión de email:', error);
      return false;
    }
  }

  /**
   * Enviar email de recuperación de contraseña
   */
  async sendPasswordResetEmail(email, resetToken) {
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || `"Parkiu" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🔐 Recupera tu contraseña - Parkiu',
      html: this.getPasswordResetTemplate(resetLink),
      text: this.getPasswordResetTextTemplate(resetLink)
    };

    return await this.sendEmail(mailOptions);
  }

  /**
   * Enviar email genérico
   */
  async sendEmail(mailOptions) {
    // Si no hay transportador configurado, simular envío
    if (!this.transporter) {
      logger.warn('📧 [SIMULADO] Email no enviado (configuración faltante)');
      logger.info(`   Para: ${mailOptions.to}`);
      logger.info(`   Asunto: ${mailOptions.subject}`);
      return {
        success: false,
        simulated: true,
        message: 'Email simulado (configuración faltante)'
      };
    }

    try {
      const info = await this.transporter.sendMail(mailOptions);
      
      logger.info(`✅ Email enviado exitosamente a ${mailOptions.to}`);
      logger.debug(`   Message ID: ${info.messageId}`);
      
      return {
        success: true,
        messageId: info.messageId
      };
    } catch (error) {
      logger.error(`❌ Error enviando email a ${mailOptions.to}:`, error);
      
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Template HTML para email de recuperación
   */
  getPasswordResetTemplate(resetLink) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Recupera tu contraseña - Parkiu</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td align="center" style="padding: 40px 0;">
              <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                
                <!-- Header -->
                <tr>
                  <td style="padding: 40px 40px 30px 40px; text-align: center; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 8px 8px 0 0;">
                    <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                      🅿️ Parkiu
                    </h1>
                    <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 14px; opacity: 0.9;">
                      Sistema de Gestión de Estacionamientos
                    </p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px;">
                    <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px;">
                      Recupera tu contraseña
                    </h2>
                    
                    <p style="margin: 0 0 20px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                      Hola,
                    </p>
                    
                    <p style="margin: 0 0 20px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                      Recibimos una solicitud para restablecer la contraseña de tu cuenta en Parkiu.
                    </p>
                    
                    <p style="margin: 0 0 30px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                      Haz clic en el botón de abajo para crear una nueva contraseña:
                    </p>

                    <!-- Button -->
                    <table role="presentation" style="margin: 0 auto;">
                      <tr>
                        <td style="border-radius: 8px; background: #3b82f6;">
                          <a href="${resetLink}" target="_blank" style="display: inline-block; padding: 16px 32px; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: bold;">
                            Restablecer mi contraseña
                          </a>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 30px 0 20px 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                      O copia y pega este enlace en tu navegador:
                    </p>
                    
                    <p style="margin: 0 0 30px 0; padding: 12px; background-color: #f3f4f6; border-radius: 6px; word-break: break-all;">
                      <a href="${resetLink}" style="color: #3b82f6; text-decoration: none; font-size: 14px;">
                        ${resetLink}
                      </a>
                    </p>

                    <!-- Warning -->
                    <table role="presentation" style="width: 100%; border-left: 4px solid #f59e0b; background-color: #fffbeb; border-radius: 6px; margin: 30px 0;">
                      <tr>
                        <td style="padding: 16px;">
                          <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                            <strong>⚠️ Importante:</strong> Este enlace expirará en <strong>1 hora</strong> por seguridad.
                          </p>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                      Si no solicitaste este cambio, puedes ignorar este email de forma segura. Tu contraseña no será modificada.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="padding: 30px 40px; background-color: #f9fafb; border-radius: 0 0 8px 8px; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px; text-align: center;">
                      Saludos,<br>
                      <strong>El equipo de Parkiu</strong>
                    </p>
                    <p style="margin: 0; color: #9ca3af; font-size: 12px; text-align: center;">
                      Este es un email automático, por favor no respondas a este mensaje.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }

  /**
   * Template de texto plano para email de recuperación
   */
  getPasswordResetTextTemplate(resetLink) {
    return `
🅿️ PARKIU - Recupera tu contraseña

Hola,

Recibimos una solicitud para restablecer la contraseña de tu cuenta en Parkiu.

Para crear una nueva contraseña, visita el siguiente enlace:
${resetLink}

⚠️ IMPORTANTE: Este enlace expirará en 1 hora por seguridad.

Si no solicitaste este cambio, puedes ignorar este email de forma segura. Tu contraseña no será modificada.

Saludos,
El equipo de Parkiu

---
Este es un email automático, por favor no respondas a este mensaje.
    `.trim();
  }
}

// Exportar instancia única (Singleton)
module.exports = new EmailService();


