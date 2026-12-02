const express = require('express');
const router = express.Router();

const sectionController = require('../controllers/section.controller');
const { verificarUsuario, verificarAdmin } = require('../middleware/middleware');

router.get('/', verificarUsuario, sectionController.obtenerSecciones);
router.get('/:id', verificarUsuario, sectionController.obtenerSeccionPorId);
router.post('/', verificarUsuario, verificarAdmin, sectionController.crearSeccion);
router.put('/:id', verificarUsuario, verificarAdmin, sectionController.actualizarSeccion);
router.patch('/:id/status', verificarUsuario, verificarAdmin, sectionController.cambiarEstadoSeccion);

module.exports = router;
