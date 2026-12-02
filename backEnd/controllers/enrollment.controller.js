const enrollmentService = require('../services/enrollment.service');

const obtenerMiMatricula = async (req, res) => {
    try {
        const resultado = await enrollmentService.obtenerMatriculaActual(req.usuario._id);

        res.status(200).json({
            success: true,
            data: resultado
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al consultar matrícula'
        });
    }
};

const agregarSeleccion = async (req, res) => {
    try {
        const resultado = await enrollmentService.agregarASeleccion(
            req.usuario._id,
            req.body.seccionId
        );

        res.status(200).json({
            success: true,
            message: 'Asignatura agregada a la selección provisional',
            data: resultado
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al agregar a selección'
        });
    }
};

const quitarSeleccion = async (req, res) => {
    try {
        const resultado = await enrollmentService.quitarDeSeleccion(
            req.usuario._id,
            req.params.seccionId
        );

        res.status(200).json({
            success: true,
            message: 'Asignatura quitada de la selección provisional',
            data: resultado
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al quitar de selección'
        });
    }
};

const confirmarMatricula = async (req, res) => {
    try {
        const matricula = await enrollmentService.confirmarMatricula(
            req.usuario._id,
            req.body.seccionIds || null
        );

        res.status(201).json({
            success: true,
            message: 'Matrícula confirmada correctamente',
            data: matricula
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al confirmar matrícula'
        });
    }
};

const retirarAsignatura = async (req, res) => {
    try {
        const matricula = await enrollmentService.retirarAsignatura(
            req.params.id,
            req.usuario._id,
            req.body.seccionId,
            req.body.motivo
        );

        res.status(200).json({
            success: true,
            message: 'Asignatura retirada correctamente',
            data: matricula
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al retirar asignatura'
        });
    }
};

const obtenerComprobante = async (req, res) => {
    try {
        const comprobante = await enrollmentService.obtenerComprobante(
            req.params.id,
            req.usuario
        );

        res.status(200).json({
            success: true,
            data: comprobante
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener comprobante'
        });
    }
};

const obtenerMovimientos = async (req, res) => {
    try {
        const movimientos = await enrollmentService.obtenerMovimientos(req.usuario._id);

        res.status(200).json({
            success: true,
            total: movimientos.length,
            data: movimientos
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener movimientos'
        });
    }
};

module.exports = {
    obtenerMiMatricula,
    agregarSeleccion,
    quitarSeleccion,
    confirmarMatricula,
    retirarAsignatura,
    obtenerComprobante,
    obtenerMovimientos
};
