const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const { verificarUsuario } = require('../middleware/middleware');

router.post('/register', authController.registrar);
router.post('/login', authController.login);
router.get('/me', verificarUsuario, authController.obtenerUsuarioSesion);
router.put('/password', verificarUsuario, authController.cambiarContrasena);

module.exports = router;
