const Carrera = require('../models/Carrera');
const { crearError } = require('./service.helpers');

const obtenerCarreras = async (soloActivas = true) => {
    const filtro = soloActivas ? { activa: true } : {};
    const carreras = await Carrera.find(filtro).sort({ nombre: 1 });
    return carreras;
};

const obtenerCarreraPorId = async (id) => {
    const carrera = await Carrera.findById(id);
    if (!carrera) {
        throw crearError('Carrera no encontrada', 404);
    }
    return carrera;
};

const crearCarrera = async (datos) => {
    const codigo = (datos.codigo || '').trim().toUpperCase();
    const existente = await Carrera.findOne({ codigo });
    if (existente) {
        throw crearError(`Ya existe una carrera con el código ${codigo}`, 409);
    }

    const nuevaCarrera = await Carrera.create({
        nombre: (datos.nombre || '').trim(),
        codigo,
        descripcion: (datos.descripcion || '').trim(),
        activa: datos.activa !== undefined ? Boolean(datos.activa) : true
    });
    return nuevaCarrera;
};

const actualizarCarrera = async (id, datos) => {
    const payload = { ...datos };
    if (payload.codigo) {
        payload.codigo = payload.codigo.trim().toUpperCase();
    }

    const carreraActualizada = await Carrera.findByIdAndUpdate(
        id,
        payload,
        { returnDocument: 'after', runValidators: true }
    );

    if (!carreraActualizada) {
        throw crearError('Carrera no encontrada', 404);
    }
    return carreraActualizada;
};

const cambiarEstadoCarrera = async (id, activa) => {
    const carrera = await Carrera.findByIdAndUpdate(
        id,
        { activa: Boolean(activa) },
        { returnDocument: 'after', runValidators: true }
    );

    if (!carrera) {
        throw crearError('Carrera no encontrada', 404);
    }
    return carrera;
};

module.exports = {
    obtenerCarreras,
    obtenerCarreraPorId,
    crearCarrera,
    actualizarCarrera,
    cambiarEstadoCarrera
};
