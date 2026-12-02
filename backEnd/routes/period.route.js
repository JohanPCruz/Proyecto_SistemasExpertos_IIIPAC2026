const express = require('express');
const router = express.Router();

const periodController = require('../controllers/period.controller');
const { verificarUsuario, verificarAdmin } = require('../middleware/middleware');

router.get('/active', periodController.obtenerPeriodoActivo);
router.get('/', verificarUsuario, verificarAdmin, periodController.obtenerPeriodos);
router.post('/', verificarUsuario, verificarAdmin, periodController.crearPeriodo);
router.put('/:id', verificarUsuario, verificarAdmin, periodController.actualizarPeriodo);
router.patch('/:id/status', verificarUsuario, verificarAdmin, periodController.cambiarEstadoPeriodo);

module.exports = router;
