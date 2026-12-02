const Asignatura = require('../models/Asignaturas');
const Carrera = require('../models/Carrera');
const { crearError } = require('./service.helpers');

const validarPrerrequisitos = async (asignaturaId, prerrequisitos = []) => {
    if (!Array.isArray(prerrequisitos) || prerrequisitos.length === 0) {
        return [];
    }

    const unicos = [];
    for (let id of prerrequisitos) {
        const idStr = String(id);
        if (!unicos.includes(idStr)) {
            unicos.push(idStr);
        }
    }

    if (asignaturaId && unicos.includes(String(asignaturaId))) {
        throw crearError('Una asignatura no puede ser prerrequisito de sí misma', 400);
    }

    const encontrados = await Asignatura.find({ _id: { $in: unicos } });
    if (encontrados.length !== unicos.length) {
        throw crearError('Uno o más prerrequisitos no existen', 400);
    }

    return unicos;
};

const obtenerAsignaturas = async (filtros = {}) => {
    const filtroMongo = {};
    if (!filtros.incluirInactivas) {
        filtroMongo.activa = true;
    }
    if (filtros.carreraId) {
        filtroMongo.carreraId = filtros.carreraId;
    }

    const asignaturas = await Asignatura.find(filtroMongo)
        .populate('carreraId', 'nombre codigo')
        .populate('prerrequisitos', 'codigo nombre creditos')
        .sort({ codigo: 1 });

    const termino = (filtros.busqueda || '').trim().toLowerCase();
    if (!termino) {
        return asignaturas;
    }

    const filtradas = [];
    for (let asig of asignaturas) {
        const texto = `${asig.codigo} ${asig.nombre}`.toLowerCase();
        if (texto.includes(termino)) {
            filtradas.push(asig);
        }
    }

    return filtradas;
};

const obtenerAsignaturaPorId = async (id) => {
    const asignatura = await Asignatura.findById(id)
        .populate('carreraId', 'nombre codigo')
        .populate('prerrequisitos', 'codigo nombre creditos');

    if (!asignatura) {
        throw crearError('Asignatura no encontrada', 404);
    }

    return asignatura;
};

const crearAsignatura = async (datos) => {
    const codigo = (datos.codigo || '').trim().toUpperCase();
    if (!codigo || !datos.nombre || !datos.creditos || !datos.carreraId) {
        throw crearError('Código, nombre, créditos y carrera son obligatorios', 400);
    }

    const existente = await Asignatura.findOne({ codigo: codigo });
    if (existente) {
        throw crearError('Ya existe una asignatura con el código ' + codigo, 409);
    }

    const carrera = await Carrera.findById(datos.carreraId);
    if (!carrera) {
        throw crearError('La carrera seleccionada no existe', 400);
    }

    const prerrequisitos = await validarPrerrequisitos(null, datos.prerrequisitos);

    const nuevaAsignatura = await Asignatura.create({
        codigo,
        nombre: datos.nombre.trim(),
        creditos: Number(datos.creditos),
        descripcion: (datos.descripcion || '').trim(),
        prerrequisitos,
        carreraId: datos.carreraId,
        activa: datos.activa !== undefined ? Boolean(datos.activa) : true
    });

    return obtenerAsignaturaPorId(nuevaAsignatura._id);
};

const actualizarAsignatura = async (id, datos) => {
    const actual = await Asignatura.findById(id);
    if (!actual) {
        throw crearError('Asignatura no encontrada', 404);
    }

    const payload = { ...datos };
    if (payload.codigo) {
        payload.codigo = payload.codigo.trim().toUpperCase();
        const duplicado = await Asignatura.findOne({ codigo: payload.codigo, _id: { $ne: id } });
        if (duplicado) {
            throw crearError('Ya existe otra asignatura con el código ' + payload.codigo, 409);
        }
    }

    if (payload.carreraId) {
        const carrera = await Carrera.findById(payload.carreraId);
        if (!carrera) {
            throw crearError('La carrera seleccionada no existe', 400);
        }
    }

    if (payload.prerrequisitos !== undefined) {
        payload.prerrequisitos = await validarPrerrequisitos(id, payload.prerrequisitos);
    }

    await Asignatura.findByIdAndUpdate(id, payload, { returnDocument: 'after', runValidators: true });
    return obtenerAsignaturaPorId(id);
};

const cambiarEstadoAsignatura = async (id, activa) => {
    const asignatura = await Asignatura.findByIdAndUpdate(
        id,
        { activa: Boolean(activa) },
        { returnDocument: 'after', runValidators: true }
    );

    if (!asignatura) {
        throw crearError('Asignatura no encontrada', 404);
    }

    return obtenerAsignaturaPorId(id);
};

module.exports = {
    obtenerAsignaturas,
    obtenerAsignaturaPorId,
    crearAsignatura,
    actualizarAsignatura,
    cambiarEstadoAsignatura
};
