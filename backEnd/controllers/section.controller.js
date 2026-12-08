const sectionService = require('../services/section.service');

const obtenerSecciones = async (req, res) => {
    try {
        const esAdmin = req.usuario && req.usuario.rol === 'admin';
        const secciones = await sectionService.obtenerSecciones({
            periodoId: req.query.periodoId,
            asignaturaId: req.query.asignaturaId,
            // El estudiante solo ve la oferta de su carrera; el admin puede filtrar por cualquiera
            carreraId: esAdmin ? req.query.carreraId : undefined,
            carreraEstudiante: esAdmin ? null : req.usuario.carreraId,
            periodoPlan: req.query.periodoPlan,
            busqueda: req.query.busqueda,
            jornada: req.query.jornada,
            soloConCupo: req.query.soloConCupo === 'true',
            incluirInactivas: esAdmin && req.query.incluirInactivas === 'true'
        });

        res.status(200).json({
            success: true,
            total: secciones.length,
            data: secciones
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener las secciones'
        });
    }
};

const obtenerSeccionPorId = async (req, res) => {
    try {
        const esAdmin = req.usuario && req.usuario.rol === 'admin';
        const seccion = await sectionService.obtenerSeccionPorId(req.params.id, esAdmin ? null : req.usuario.carreraId);

        res.status(200).json({
            success: true,
            data: seccion
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener la sección'
        });
    }
};

const crearSeccion = async (req, res) => {
    try {
        const nuevaSeccion = await sectionService.crearSeccion(req.body);

        res.status(201).json({
            success: true,
            message: 'Sección creada correctamente',
            data: nuevaSeccion
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al crear la sección'
        });
    }
};

const actualizarSeccion = async (req, res) => {
    try {
        const seccionActualizada = await sectionService.actualizarSeccion(
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: 'Sección actualizada correctamente',
            data: seccionActualizada
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al actualizar la sección'
        });
    }
};

const cambiarEstadoSeccion = async (req, res) => {
    try {
        const seccion = await sectionService.cambiarEstadoSeccion(
            req.params.id,
            req.body.activa
        );

        res.status(200).json({
            success: true,
            message: 'Estado de la sección actualizado',
            data: seccion
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al cambiar el estado de la sección'
        });
    }
};

module.exports = {
    obtenerSecciones,
    obtenerSeccionPorId,
    crearSeccion,
    actualizarSeccion,
    cambiarEstadoSeccion
};
