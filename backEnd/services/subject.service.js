const mongoose = require('mongoose');
const Asignatura = require('../models/Asignaturas');
const Carrera = require('../models/Carrera');
const { crearError, POBLAR_PLANES, idDe } = require('./service.helpers');

const FORMATO_CODIGO = /^[A-Z]{2,4}-\d{3,4}$/;

// Acepta requisitos como ids o como códigos ("MM-110") y devuelve los ids.
// Cada requisito debe estar en el plan de la misma carrera; si no, el estudiante
// de esa carrera nunca podría aprobarlo y la asignatura quedaría bloqueada.
const resolverPrerrequisitos = async (asignaturaId, codigoPropio, requisitos = [], carrera = null) => {
    if (!Array.isArray(requisitos) || requisitos.length === 0) {
        return [];
    }

    const ids = [];
    const noEncontrados = [];
    const fueraDelPlan = [];
    for (let valor of requisitos) {
        const texto = String(idDe(valor) || '').trim();
        if (!texto) continue;

        let asig = null;
        if (mongoose.isValidObjectId(texto) && !texto.includes('-')) {
            asig = await Asignatura.findById(texto).select('_id codigo planes');
        } else {
            asig = await Asignatura.findOne({ codigo: texto.toUpperCase() }).select('_id codigo planes');
        }

        if (!asig) {
            noEncontrados.push(texto);
            continue;
        }
        if ((asignaturaId && String(asig._id) === String(asignaturaId)) || asig.codigo === codigoPropio) {
            throw crearError('Una asignatura no puede ser prerrequisito de sí misma', 400);
        }
        if (carrera && !(asig.planes || []).some((p) => String(p.carreraId) === String(carrera._id))) {
            fueraDelPlan.push(asig.codigo);
            continue;
        }
        if (!ids.includes(String(asig._id))) {
            ids.push(String(asig._id));
        }
    }

    if (noEncontrados.length > 0) {
        throw crearError('Estos requisitos no existen en el catálogo: ' + noEncontrados.join(', '), 400);
    }
    if (fueraDelPlan.length > 0) {
        throw crearError(`Estos requisitos no forman parte del plan de ${carrera.nombre}: ${fueraDelPlan.join(', ')}`, 400);
    }
    return ids;
};

// Valida la lista de planes [{ carreraId, periodo, prerrequisitos }]
const validarPlanes = async (asignaturaId, codigoPropio, planes) => {
    if (!Array.isArray(planes) || planes.length === 0) {
        throw crearError('La asignatura debe pertenecer al menos a una carrera', 400);
    }

    const resultado = [];
    const carrerasVistas = [];
    for (let plan of planes) {
        const carreraId = String(idDe(plan.carreraId) || '');
        if (!mongoose.isValidObjectId(carreraId)) {
            throw crearError('Selecciona la carrera de cada plan de estudios', 400);
        }
        if (carrerasVistas.includes(carreraId)) {
            throw crearError('Una carrera no puede repetirse en los planes de la asignatura', 400);
        }
        carrerasVistas.push(carreraId);

        const carrera = await Carrera.findById(carreraId);
        if (!carrera) {
            throw crearError('Una de las carreras seleccionadas no existe', 400);
        }

        const periodo = Number(plan.periodo);
        if (!Number.isInteger(periodo) || periodo < 1 || periodo > 20) {
            throw crearError(`El período del plan de ${carrera.nombre} debe ser un número entre 1 y 20`, 400);
        }

        const prerrequisitos = await resolverPrerrequisitos(asignaturaId, codigoPropio, plan.prerrequisitos, carrera);
        resultado.push({ carreraId, periodo, prerrequisitos });
    }
    return resultado;
};

const obtenerAsignaturas = async (filtros = {}) => {
    const filtroMongo = {};
    if (!filtros.incluirInactivas) {
        filtroMongo.activa = true;
    }
    if (filtros.carreraId) {
        if (!mongoose.isValidObjectId(filtros.carreraId)) {
            return [];
        }
        filtroMongo['planes.carreraId'] = filtros.carreraId;
    }

    const asignaturas = await Asignatura.find(filtroMongo)
        .populate(POBLAR_PLANES)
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
    const asignatura = await Asignatura.findById(id).populate(POBLAR_PLANES);

    if (!asignatura) {
        throw crearError('Asignatura no encontrada', 404);
    }

    return asignatura;
};

const crearAsignatura = async (datos) => {
    const codigo = (datos.codigo || '').trim().toUpperCase();
    if (!codigo || !datos.nombre || !datos.creditos) {
        throw crearError('Código, nombre y créditos son obligatorios', 400);
    }
    if (!FORMATO_CODIGO.test(codigo)) {
        throw crearError('El código debe tener el formato AAA-000 (de 2 a 4 letras y de 3 a 4 dígitos)', 400);
    }

    const existente = await Asignatura.findOne({ codigo: codigo });
    if (existente) {
        throw crearError('Ya existe una asignatura con el código ' + codigo, 409);
    }

    const planes = await validarPlanes(null, codigo, datos.planes);

    const nuevaAsignatura = await Asignatura.create({
        codigo,
        nombre: datos.nombre.trim(),
        creditos: Number(datos.creditos),
        descripcion: (datos.descripcion || '').trim(),
        planes,
        activa: datos.activa !== undefined ? Boolean(datos.activa) : true
    });

    return obtenerAsignaturaPorId(nuevaAsignatura._id);
};

const actualizarAsignatura = async (id, datos) => {
    const actual = await Asignatura.findById(id);
    if (!actual) {
        throw crearError('Asignatura no encontrada', 404);
    }

    const payload = {};
    if (datos.codigo !== undefined) {
        payload.codigo = String(datos.codigo).trim().toUpperCase();
        if (!FORMATO_CODIGO.test(payload.codigo)) {
            throw crearError('El código debe tener el formato AAA-000 (de 2 a 4 letras y de 3 a 4 dígitos)', 400);
        }
        const duplicado = await Asignatura.findOne({ codigo: payload.codigo, _id: { $ne: id } });
        if (duplicado) {
            throw crearError('Ya existe otra asignatura con el código ' + payload.codigo, 409);
        }
    }
    if (datos.nombre !== undefined) payload.nombre = String(datos.nombre).trim();
    if (datos.creditos !== undefined) payload.creditos = Number(datos.creditos);
    if (datos.descripcion !== undefined) payload.descripcion = String(datos.descripcion).trim();

    if (datos.planes !== undefined) {
        payload.planes = await validarPlanes(id, payload.codigo || actual.codigo, datos.planes);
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
