const express = require('express');
const router = express.Router();

const reportController = require('../controllers/report.controller');
const { verificarUsuario, verificarAdmin } = require('../middleware/middleware');

router.get('/summary', verificarUsuario, verificarAdmin, reportController.obtenerResumenAdmin);
router.get('/sections', verificarUsuario, verificarAdmin, reportController.obtenerOcupacionSecciones);
router.get('/general', verificarUsuario, verificarAdmin, reportController.obtenerReportesGenerales);

module.exports = router;
