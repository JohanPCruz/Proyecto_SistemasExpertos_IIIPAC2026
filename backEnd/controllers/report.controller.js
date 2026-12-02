const reportService = require('../services/report.service');

const obtenerResumenAdmin = async (req, res) => {
    try {
        const resumen = await reportService.obtenerResumenAdmin(req.query.periodoId);

        res.status(200).json({
            success: true,
            data: resumen
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener resumen administrativo'
        });
    }
};

const obtenerOcupacionSecciones = async (req, res) => {
    try {
        const ocupacion = await reportService.obtenerOcupacionSecciones(req.query.periodoId);

        res.status(200).json({
            success: true,
            total: ocupacion.length,
            data: ocupacion
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener ocupación de secciones'
        });
    }
};

const obtenerReportesGenerales = async (req, res) => {
    try {
        const reportes = await reportService.obtenerReportesGenerales(req.query.periodoId);

        res.status(200).json({
            success: true,
            data: reportes
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al obtener reportes generales'
        });
    }
};

module.exports = {
    obtenerResumenAdmin,
    obtenerOcupacionSecciones,
    obtenerReportesGenerales
};
