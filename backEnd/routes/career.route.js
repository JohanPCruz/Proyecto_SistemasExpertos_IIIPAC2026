const express = require('express');
const router = express.Router();

const careerController = require('../controllers/career.controller');
const { verificarUsuario, verificarAdmin } = require('../middleware/middleware');

router.get('/', careerController.obtenerCarreras);
router.post('/', verificarUsuario, verificarAdmin, careerController.crearCarrera);

module.exports = router;
