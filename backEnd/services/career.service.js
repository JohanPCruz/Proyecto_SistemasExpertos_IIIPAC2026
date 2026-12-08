const mongoose = require('mongoose');
const Carrera = require('../models/Carrera');
const Asignatura = require('../models/Asignaturas');
const Usuario = require('../models/usuarios');
const { crearError } = require('./service.helpers');

const FORMATO_CODIGO = /^[A-Z]{2,5}$/;

const validarDatosCarrera = (nombre, codigo) => {
    if (!nombre || nombre.length < 3) {
        throw crearError('El nombre de la carrera es obligatorio (mínimo 3 caracteres)', 400);
    }
    if (!FORMATO_CODIGO.test(codigo)) {
        throw crearError('El código de la carrera debe tener de 2 a 5 letras (por ejemplo ISC)', 400);
    }
};

// Agrega a cada carrera cuántas asignaturas tiene su plan y cuántos estudiantes inscritos
const agregarTotales = async (carreras) => {
    const resultado = [];
    for (let c of carreras) {
        const [asignaturas, estudiantes] = await Promise.all([
            Asignatura.countDocuments({ 'planes.carreraId': c._id }),
            Usuario.countDocuments({ carreraId: c._id, rol: 'estudiante' })
        ]);
        resultado.push({ ...c.toObject(), totalAsignaturas: asignaturas, totalEstudiantes: estudiantes });
    }
    return resultado;
};

const obtenerCarreras = async (soloActivas = true, conTotales = false) => {
    const filtro = soloActivas ? { activa: true } : {};
    const carreras = await Carrera.find(filtro).sort({ nombre: 1 });
    return conTotales ? agregarTotales(carreras) : carreras;
};

const obtenerCarreraPorId = async (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw crearError('Carrera no encontrada', 404);
    }
    const carrera = await Carrera.findById(id);
    if (!carrera) {
        throw crearError('Carrera no encontrada', 404);
    }
    return carrera;
};

const crearCarrera = async (datos) => {
    const nombre = (datos.nombre || '').trim();
    const codigo = (datos.codigo || '').trim().toUpperCase();
    validarDatosCarrera(nombre, codigo);

    const existente = await Carrera.findOne({ codigo });
    if (existente) {
        throw crearError(`Ya existe una carrera con el código ${codigo}`, 409);
    }

    const nuevaCarrera = await Carrera.create({
        nombre,
        codigo,
        descripcion: (datos.descripcion || '').trim(),
        activa: datos.activa !== undefined ? Boolean(datos.activa) : true
    });
    return nuevaCarrera;
};

const actualizarCarrera = async (id, datos) => {
    const actual = await obtenerCarreraPorId(id);

    const nombre = datos.nombre !== undefined ? String(datos.nombre).trim() : actual.nombre;
    const codigo = datos.codigo !== undefined ? String(datos.codigo).trim().toUpperCase() : actual.codigo;
    validarDatosCarrera(nombre, codigo);

    const duplicada = await Carrera.findOne({ codigo, _id: { $ne: id } });
    if (duplicada) {
        throw crearError(`Ya existe otra carrera con el código ${codigo}`, 409);
    }

    const payload = { nombre, codigo };
    if (datos.descripcion !== undefined) {
        payload.descripcion = String(datos.descripcion).trim();
    }

    return Carrera.findByIdAndUpdate(id, payload, { returnDocument: 'after', runValidators: true });
};

// No se elimina: una carrera desactivada deja de aparecer en el registro,
// pero sus estudiantes y asignaturas se conservan
const cambiarEstadoCarrera = async (id, activa) => {
    await obtenerCarreraPorId(id);
    return Carrera.findByIdAndUpdate(
        id,
        { activa: Boolean(activa) },
        { returnDocument: 'after', runValidators: true }
    );
};

module.exports = {
    obtenerCarreras,
    obtenerCarreraPorId,
    crearCarrera,
    actualizarCarrera,
    cambiarEstadoCarrera
};
