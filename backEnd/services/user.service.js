const mongoose = require('mongoose');
const Usuario = require('../models/usuarios');
const Matricula = require('../models/Matriculas');
const Periodo = require('../models/Periodos');
const { crearError } = require('./service.helpers');

const obtenerPerfil = async (usuarioId) => {
    const usuario = await Usuario.findById(usuarioId)
        .select('-passwordHash')
        .populate('carreraId', 'nombre codigo');

    if (!usuario) {
        throw crearError('Usuario no encontrado', 404);
    }

    return usuario;
};

const actualizarPerfil = async (usuarioId, datosPermitidos = {}) => {
    const actualizaciones = {};

    if (datosPermitidos.telefono !== undefined) {
        actualizaciones.telefono = String(datosPermitidos.telefono).trim();
    }
    if (datosPermitidos.correoPersonal !== undefined) {
        actualizaciones.correoPersonal = String(datosPermitidos.correoPersonal).trim().toLowerCase();
    }

    const usuarioActualizado = await Usuario.findByIdAndUpdate(
        usuarioId,
        actualizaciones,
        { returnDocument: 'after', runValidators: true }
    )
        .select('-passwordHash')
        .populate('carreraId', 'nombre codigo');

    if (!usuarioActualizado) {
        throw crearError('Usuario no encontrado', 404);
    }

    return usuarioActualizado;
};

const obtenerHistorialAcademico = async (usuarioId) => {
    const usuario = await Usuario.findById(usuarioId)
        .select('asignaturasAprobadas')
        .populate('asignaturasAprobadas', 'codigo nombre creditos');

    if (!usuario) {
        throw crearError('Usuario no encontrado', 404);
    }

    return usuario.asignaturasAprobadas || [];
};

const obtenerEstudiantes = async (filtros = {}) => {
    const filtroMongo = { rol: 'estudiante' };
    if (filtros.carreraId) {
        if (!mongoose.isValidObjectId(filtros.carreraId)) return [];
        filtroMongo.carreraId = filtros.carreraId;
    }
    const estudiantes = await Usuario.find(filtroMongo)
        .select('-passwordHash')
        .populate('carreraId', 'nombre codigo');

    const termino = (filtros.busqueda || '').trim().toLowerCase();
    const filtrados = [];

    for (let est of estudiantes) {
        if (termino) {
            const nombreCompleto = `${est.nombre} ${est.apellido} ${est.numeroCuenta} ${est.correo}`.toLowerCase();
            if (!nombreCompleto.includes(termino)) {
                continue;
            }
        }
        filtrados.push(est);
    }

    const periodoActivo = await Periodo.findOne().sort({ inicioMatricula: -1 });
    const resultado = [];

    for (let est of filtrados) {
        let matricula = null;
        if (periodoActivo) {
            matricula = await Matricula.findOne({
                estudianteId: est._id,
                periodoId: periodoActivo._id
            });
        }
        resultado.push({
            ...est.toObject(),
            matricula
        });
    }

    return resultado;
};

const obtenerDetalleEstudiante = async (estudianteId) => {
    const estudiante = await Usuario.findOne({ _id: estudianteId, rol: 'estudiante' })
        .select('-passwordHash')
        .populate('carreraId', 'nombre codigo')
        .populate('asignaturasAprobadas', 'codigo nombre creditos');

    if (!estudiante) {
        throw crearError('Estudiante no encontrado', 404);
    }

    const periodoActivo = await Periodo.findOne().sort({ inicioMatricula: -1 });
    let matricula = null;

    if (periodoActivo) {
        matricula = await Matricula.findOne({
            estudianteId: estudiante._id,
            periodoId: periodoActivo._id
        }).populate({
            path: 'secciones',
            populate: { path: 'asignaturaId', select: 'codigo nombre creditos' }
        });
    }

    return {
        estudiante,
        periodo: periodoActivo,
        matricula
    };
};

module.exports = {
    obtenerPerfil,
    actualizarPerfil,
    obtenerHistorialAcademico,
    obtenerEstudiantes,
    obtenerDetalleEstudiante
};
