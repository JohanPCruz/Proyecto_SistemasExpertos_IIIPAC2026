const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const { verificarUsuario, verificarAdmin } = require('../middleware/middleware');

router.get('/profile', verificarUsuario, userController.obtenerPerfil);
router.put('/profile', verificarUsuario, userController.actualizarPerfil);
router.get('/history', verificarUsuario, userController.obtenerHistorialAcademico);
router.get('/students', verificarUsuario, verificarAdmin, userController.obtenerEstudiantes);
router.get('/students/:id', verificarUsuario, verificarAdmin, userController.obtenerDetalleEstudiante);

module.exports = router;
