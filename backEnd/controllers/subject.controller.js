const subjectService = require('../services/subject.service');

const obtenerAsignaturas = async (req, res) => {
    try {
        const asignaturas = await subjectService.obtenerAsignaturas({
            busqueda: req.query.busqueda,
            carreraId: req.query.carreraId,
            incluirInactivas: req.query.incluirInactivas === 'true'
        });

        res.status(200).json({
            success: true,
            total: asignaturas.length,
            data: asignaturas
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener las asignaturas'
        });
    }
};

const obtenerAsignaturaPorId = async (req, res) => {
    try {
        const asignatura = await subjectService.obtenerAsignaturaPorId(req.params.id);

        res.status(200).json({
            success: true,
            data: asignatura
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener la asignatura'
        });
    }
};

const crearAsignatura = async (req, res) => {
    try {
        const nuevaAsignatura = await subjectService.crearAsignatura(req.body);

        res.status(201).json({
            success: true,
            message: 'Asignatura creada correctamente',
            data: nuevaAsignatura
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al crear la asignatura'
        });
    }
};

const actualizarAsignatura = async (req, res) => {
    try {
        const asignaturaActualizada = await subjectService.actualizarAsignatura(
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: 'Asignatura actualizada correctamente',
            data: asignaturaActualizada
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al actualizar la asignatura'
        });
    }
};

const cambiarEstadoAsignatura = async (req, res) => {
    try {
        const asignatura = await subjectService.cambiarEstadoAsignatura(
            req.params.id,
            req.body.activa
        );

        res.status(200).json({
            success: true,
            message: 'Estado de la asignatura actualizado',
            data: asignatura
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al cambiar el estado de la asignatura'
        });
    }
};

module.exports = {
    obtenerAsignaturas,
    obtenerAsignaturaPorId,
    crearAsignatura,
    actualizarAsignatura,
    cambiarEstadoAsignatura
};
