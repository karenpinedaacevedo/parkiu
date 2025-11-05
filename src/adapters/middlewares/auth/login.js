const { body, validationResult } = require('express-validator');

const validateLogin = [
    body('password')
        .isString()
        .withMessage('Password must be a string')
        .notEmpty()
        .withMessage('Password cannot be empty'),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        // Normalizar: si viene 'email', copiarlo a 'username' para compatibilidad
        if (req.body.email && !req.body.username) {
            req.body.username = req.body.email;
        }
        
        // Validar que al menos uno esté presente
        if (!req.body.username && !req.body.email) {
            return res.status(400).json({ 
                message: 'Se requiere username o email para iniciar sesión' 
            });
        }

        next();
    }
];

module.exports = validateLogin;
