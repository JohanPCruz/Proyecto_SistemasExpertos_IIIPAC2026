const careerService = require('../services/career.service');

const responderError = (res, error, mensaje) => {
    res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode ? error.message : mensaje
    });
};

const obtenerCarreras = async (req, res) => {
    try {
        const soloActivas = req.query.todas !== 'true';
        const conTotales = req.query.totales === 'true';
        const carreras = await careerService.obtenerCarreras(soloActivas, conTotales);

        res.status(200).json({
            success: true,
            total: carreras.length,
            data: carreras
        });
    } catch (error) {
        responderError(res, error, 'Error al obtener carreras');
    }
};

const obtenerCarreraPorId = async (req, res) => {
    try {
        const carrera = await careerService.obtenerCarreraPorId(req.params.id);
        res.status(200).json({ success: true, data: carrera });
    } catch (error) {
        responderError(res, error, 'Error al obtener la carrera');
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
        responderError(res, error, 'Error al crear carrera');
    }
};

const actualizarCarrera = async (req, res) => {
    try {
        const carrera = await careerService.actualizarCarrera(req.params.id, req.body);
        res.status(200).json({
            success: true,
            message: 'Carrera actualizada correctamente',
            data: carrera
        });
    } catch (error) {
        responderError(res, error, 'Error al actualizar la carrera');
    }
};

const cambiarEstadoCarrera = async (req, res) => {
    try {
        if (typeof req.body.activa !== 'boolean') {
            return res.status(400).json({ success: false, message: 'El campo activa debe ser verdadero o falso' });
        }
        const carrera = await careerService.cambiarEstadoCarrera(req.params.id, req.body.activa);
        res.status(200).json({
            success: true,
            message: carrera.activa ? 'Carrera activada correctamente' : 'Carrera desactivada correctamente',
            data: carrera
        });
    } catch (error) {
        responderError(res, error, 'Error al cambiar el estado de la carrera');
    }
};

module.exports = {
    obtenerCarreras,
    obtenerCarreraPorId,
    crearCarrera,
    actualizarCarrera,
    cambiarEstadoCarrera
};
