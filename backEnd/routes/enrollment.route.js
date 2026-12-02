const express = require('express');
const router = express.Router();

const enrollmentController = require('../controllers/enrollment.controller');
const { verificarUsuario } = require('../middleware/middleware');

router.get('/me', verificarUsuario, enrollmentController.obtenerMiMatricula);
router.get('/movements', verificarUsuario, enrollmentController.obtenerMovimientos);
router.post('/selection', verificarUsuario, enrollmentController.agregarSeleccion);
router.delete('/selection/:seccionId', verificarUsuario, enrollmentController.quitarSeleccion);
router.post('/', verificarUsuario, enrollmentController.confirmarMatricula);
router.post('/:id/withdraw', verificarUsuario, enrollmentController.retirarAsignatura);
router.get('/:id/receipt', verificarUsuario, enrollmentController.obtenerComprobante);

module.exports = router;
