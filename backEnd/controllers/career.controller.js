const careerService = require('../services/career.service');

const obtenerCarreras = async (req, res) => {
    try {
        const soloActivas = req.query.todas !== 'true';
        const carreras = await careerService.obtenerCarreras(soloActivas);

        res.status(200).json({
            success: true,
            total: carreras.length,
            data: carreras
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener carreras'
        });
    }
};

const crearCarrera = async (req, res) => {
    try {
        const carrera = await careerService.crearCarrera(req.body);

        res.status(201).json({
            success: true,
            message: 'Carrera creada correctamente',
            data: carrera
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al crear carrera'
        });
    }
};

module.exports = {
    obtenerCarreras,
    crearCarrera
};
