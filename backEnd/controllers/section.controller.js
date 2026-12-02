const sectionService = require('../services/section.service');

const obtenerSecciones = async (req, res) => {
    try {
        const secciones = await sectionService.obtenerSecciones({
            periodoId: req.query.periodoId,
            asignaturaId: req.query.asignaturaId,
            carreraId: req.query.carreraId,
            busqueda: req.query.busqueda,
            jornada: req.query.jornada,
            soloConCupo: req.query.soloConCupo === 'true',
            incluirInactivas: req.query.incluirInactivas === 'true'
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
        const seccion = await sectionService.obtenerSeccionPorId(req.params.id);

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
