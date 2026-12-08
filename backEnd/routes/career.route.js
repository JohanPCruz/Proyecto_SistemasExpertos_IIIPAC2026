const express = require('express');
const router = express.Router();

const careerController = require('../controllers/career.controller');
const { verificarUsuario, verificarAdmin } = require('../middleware/middleware');

// Público: el formulario de registro necesita la lista de carreras activas
router.get('/', careerController.obtenerCarreras);
router.get('/:id', verificarUsuario, careerController.obtenerCarreraPorId);
router.post('/', verificarUsuario, verificarAdmin, careerController.crearCarrera);
router.put('/:id', verificarUsuario, verificarAdmin, careerController.actualizarCarrera);
router.patch('/:id/status', verificarUsuario, verificarAdmin, careerController.cambiarEstadoCarrera);

module.exports = router;
