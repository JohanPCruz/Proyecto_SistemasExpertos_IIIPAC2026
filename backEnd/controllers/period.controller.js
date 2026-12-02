const periodService = require('../services/period.service');

const obtenerPeriodoActivo = async (req, res) => {
    try {
        const periodo = await periodService.obtenerPeriodoActivo();

        res.status(200).json({
            success: true,
            data: periodo
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener el período activo'
        });
    }
};

const obtenerPeriodos = async (req, res) => {
    try {
        const periodos = await periodService.obtenerPeriodos();

        res.status(200).json({
            success: true,
            total: periodos.length,
            data: periodos
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener períodos'
        });
    }
};

const crearPeriodo = async (req, res) => {
    try {
        const periodo = await periodService.crearPeriodo(req.body);

        res.status(201).json({
            success: true,
            message: 'Período creado correctamente',
            data: periodo
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al crear el período'
        });
    }
};

const actualizarPeriodo = async (req, res) => {
    try {
        const periodo = await periodService.actualizarPeriodo(req.params.id, req.body);

        res.status(200).json({
            success: true,
            message: 'Período actualizado correctamente',
            data: periodo
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al actualizar el período'
        });
    }
};

const cambiarEstadoPeriodo = async (req, res) => {
    try {
        const periodo = await periodService.cambiarEstadoPeriodo(req.params.id, req.body.estado);

        res.status(200).json({
            success: true,
            message: 'Estado del período actualizado correctamente',
            data: periodo
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al cambiar el estado del período'
        });
    }
};

module.exports = {
    obtenerPeriodoActivo,
    obtenerPeriodos,
    crearPeriodo,
    actualizarPeriodo,
    cambiarEstadoPeriodo
};
