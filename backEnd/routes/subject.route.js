const express = require('express');
const router = express.Router();

const subjectController = require('../controllers/subject.controller');
const { verificarUsuario, verificarAdmin } = require('../middleware/middleware');

router.get('/', verificarUsuario, subjectController.obtenerAsignaturas);
router.get('/:id', verificarUsuario, subjectController.obtenerAsignaturaPorId);
router.post('/', verificarUsuario, verificarAdmin, subjectController.crearAsignatura);
router.put('/:id', verificarUsuario, verificarAdmin, subjectController.actualizarAsignatura);
router.patch('/:id/status', verificarUsuario, verificarAdmin, subjectController.cambiarEstadoAsignatura);

module.exports = router;
