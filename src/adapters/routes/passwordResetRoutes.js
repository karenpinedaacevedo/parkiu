const express = require('express');
const router = express.Router();

// CQRS Imports
const PasswordResetController = require('../controllers/passwordResetController');
const UserRepository = require('../../infrastructure/repositories/userRepository');
const PasswordResetTokenRepository = require('../../infrastructure/repositories/passwordResetTokenRepository');
const emailService = require('../../core/services/emailService');

const RequestPasswordResetHandler = require('../../core/services/features/passwordReset/commands/requestPasswordReset/requestPasswordResetHandler');
const VerifyResetTokenHandler = require('../../core/services/features/passwordReset/queries/verifyResetToken/verifyResetTokenHandler');
const ResetPasswordHandler = require('../../core/services/features/passwordReset/commands/resetPassword/resetPasswordHandler');

// Inicializar repositorios
const userRepository = new UserRepository();
const passwordResetTokenRepository = new PasswordResetTokenRepository();

// Inicializar handlers
const requestPasswordResetHandler = new RequestPasswordResetHandler(
  userRepository,
  passwordResetTokenRepository,
  emailService
);

const verifyResetTokenHandler = new VerifyResetTokenHandler(
  passwordResetTokenRepository
);

const resetPasswordHandler = new ResetPasswordHandler(
  userRepository,
  passwordResetTokenRepository
);

// Inicializar controller
const passwordResetController = new PasswordResetController(
  requestPasswordResetHandler,
  verifyResetTokenHandler,
  resetPasswordHandler
);

// POST /api/auth/forgot-password - Solicitar recuperación de contraseña (público)
router.post('/forgot-password', (req, res) => passwordResetController.requestPasswordReset(req, res));

// GET /api/auth/verify-reset-token/:token - Verificar si un token es válido (público)
router.get('/verify-reset-token/:token', (req, res) => passwordResetController.verifyResetToken(req, res));

// POST /api/auth/reset-password - Restablecer contraseña con token (público)
router.post('/reset-password', (req, res) => passwordResetController.resetPassword(req, res));

module.exports = router;
