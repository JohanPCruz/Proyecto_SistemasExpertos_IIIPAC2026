const userService = require('../services/user.service');

const obtenerPerfil = async (req, res) => {
    try {
        const perfil = await userService.obtenerPerfil(req.usuario._id);

        res.status(200).json({
            success: true,
            data: perfil
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener el perfil'
        });
    }
};

const actualizarPerfil = async (req, res) => {
    try {
        const perfil = await userService.actualizarPerfil(req.usuario._id, req.body);

        res.status(200).json({
            success: true,
            message: 'Perfil actualizado correctamente',
            data: perfil
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al actualizar el perfil'
        });
    }
};

const obtenerHistorialAcademico = async (req, res) => {
    try {
        const historial = await userService.obtenerHistorialAcademico(req.usuario._id);

        res.status(200).json({
            success: true,
            total: historial.length,
            data: historial
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener el historial académico'
        });
    }
};

const obtenerEstudiantes = async (req, res) => {
    try {
        const estudiantes = await userService.obtenerEstudiantes({
            busqueda: req.query.busqueda,
            carreraId: req.query.carreraId
        });

        res.status(200).json({
            success: true,
            total: estudiantes.length,
            data: estudiantes
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener estudiantes'
        });
    }
};

const obtenerDetalleEstudiante = async (req, res) => {
    try {
        const detalle = await userService.obtenerDetalleEstudiante(req.params.id);

        res.status(200).json({
            success: true,
            data: detalle
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener el detalle del estudiante'
        });
    }
};

module.exports = {
    obtenerPerfil,
    actualizarPerfil,
    obtenerHistorialAcademico,
    obtenerEstudiantes,
    obtenerDetalleEstudiante
};
