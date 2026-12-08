const Seccion = require('../models/Secciones');
const Asignatura = require('../models/Asignaturas');
const Periodo = require('../models/Periodos');
const { crearError, aMinutos, validarBloquesHorario, POBLAR_PLANES, planDeCarrera, asignaturaParaCarrera } = require('./service.helpers');

const POBLAR_ASIGNATURA = {
    path: 'asignaturaId',
    select: 'codigo nombre creditos descripcion planes activa',
    populate: POBLAR_PLANES
};

const coincideJornada = (horario = [], jornada) => {
    if (!jornada) return true;
    const j = jornada.toLowerCase();
    const primerBloque = horario[0];
    if (!primerBloque) return false;

    const mins = aMinutos(primerBloque.horaInicio);
    if (mins === null) return false;

    if (j === 'mañana' || j === 'manana') return mins < 12 * 60;
    if (j === 'tarde') return mins >= 12 * 60 && mins < 18 * 60;
    if (j === 'noche') return mins >= 18 * 60;
    return true;
};

// carreraEstudiante: si viene, la asignatura se muestra con el período y los requisitos de esa carrera
const formatearSeccion = (seccionDoc, carreraEstudiante = null) => {
    const obj = seccionDoc.toObject ? seccionDoc.toObject() : { ...seccionDoc };
    if (carreraEstudiante && obj.asignaturaId) {
        obj.asignaturaId = asignaturaParaCarrera(obj.asignaturaId, carreraEstudiante);
    }
    const cupoMaximo = Number(obj.cupoMaximo || 0);
    const cuposOcupados = Number(obj.cuposOcupados || 0);
    return {
        ...obj,
        cuposDisponibles: Math.max(0, cupoMaximo - cuposOcupados)
    };
};

const obtenerSecciones = async (filtros = {}) => {
    const query = {};

    if (!filtros.incluirInactivas) {
        query.activa = filtros.activa !== undefined ? Boolean(filtros.activa) : true;
    } else if (filtros.activa !== undefined) {
        query.activa = Boolean(filtros.activa);
    }

    if (filtros.periodoId) {
        query.periodoId = filtros.periodoId;
    } else {
        const periodoActivo = await Periodo.findOne().sort({ inicioMatricula: -1 });
        if (periodoActivo) {
            query.periodoId = periodoActivo._id;
        }
    }

    if (filtros.asignaturaId) {
        query.asignaturaId = filtros.asignaturaId;
    }

    const secciones = await Seccion.find(query)
        .populate(POBLAR_ASIGNATURA)
        .populate('periodoId', 'nombre estado maxCreditos')
        .sort({ codigoSeccion: 1 });

    const termino = (filtros.busqueda || '').trim().toLowerCase();

    const filtradas = secciones.filter((sec) => {
        if (!sec.asignaturaId) return false;
        if (!filtros.incluirInactivas && sec.asignaturaId.activa === false) return false;

        // Estudiante: solo la oferta de su carrera. Admin: filtro opcional por carrera
        const carreraFiltro = filtros.carreraEstudiante || filtros.carreraId;
        const plan = carreraFiltro ? planDeCarrera(sec.asignaturaId, carreraFiltro) : null;
        if (carreraFiltro && !plan) {
            return false;
        }

        if (filtros.periodoPlan && (!plan || Number(plan.periodo) !== Number(filtros.periodoPlan))) {
            return false;
        }

        if (filtros.soloConCupo && sec.cuposOcupados >= sec.cupoMaximo) {
            return false;
        }

        if (filtros.jornada && !coincideJornada(sec.horario, filtros.jornada)) {
            return false;
        }

        if (termino) {
            const campos = [
                sec.codigoSeccion,
                sec.docente,
                sec.aula,
                sec.asignaturaId.codigo,
                sec.asignaturaId.nombre
            ].filter(Boolean).join(' ').toLowerCase();
            if (!campos.includes(termino)) return false;
        }

        return true;
    });

    return filtradas.map((sec) => formatearSeccion(sec, filtros.carreraEstudiante));
};

const obtenerSeccionPorId = async (id, carreraEstudiante = null) => {
    const seccion = await Seccion.findById(id)
        .populate(POBLAR_ASIGNATURA)
        .populate('periodoId', 'nombre estado maxCreditos');

    if (!seccion) {
        throw crearError('Sección no encontrada', 404);
    }

    return formatearSeccion(seccion, carreraEstudiante);
};

const crearSeccion = async (datos) => {
    const { asignaturaId, periodoId, codigoSeccion, docente, horario, aula, cupoMaximo } = datos;
    if (!asignaturaId || !codigoSeccion || !docente || !aula || !cupoMaximo) {
        throw crearError('Asignatura, código de sección, docente, aula y cupo son obligatorios', 400);
    }

    validarBloquesHorario(horario);

    const asignatura = await Asignatura.findById(asignaturaId);
    if (!asignatura || asignatura.activa === false) {
        throw crearError('La asignatura no existe o está inactiva', 400);
    }

    const periodo = periodoId
        ? await Periodo.findById(periodoId)
        : await Periodo.findOne().sort({ inicioMatricula: -1 });
    if (!periodo) {
        throw crearError('No existe un período académico válido', 400);
    }

    const codigoNormalizado = String(codigoSeccion).trim();
    const duplicada = await Seccion.findOne({
        asignaturaId,
        periodoId: periodo._id,
        codigoSeccion: codigoNormalizado
    });
    if (duplicada) {
        throw crearError(`Ya existe la sección ${codigoNormalizado} para esta asignatura en el período`, 409);
    }

    if (Number(cupoMaximo) < 1) {
        throw crearError('El cupo máximo debe ser al menos 1', 400);
    }

    const nuevaSeccion = await Seccion.create({
        asignaturaId,
        periodoId: periodo._id,
        codigoSeccion: codigoNormalizado,
        docente: docente.trim(),
        horario,
        aula: aula.trim(),
        cupoMaximo: Number(cupoMaximo),
        cuposOcupados: 0,
        activa: datos.activa !== undefined ? Boolean(datos.activa) : true
    });

    return obtenerSeccionPorId(nuevaSeccion._id);
};

const actualizarSeccion = async (id, datos) => {
    const actual = await Seccion.findById(id);
    if (!actual) {
        throw crearError('Sección no encontrada', 404);
    }

    if (datos.horario !== undefined) {
        validarBloquesHorario(datos.horario);
    }

    if (datos.cupoMaximo !== undefined && Number(datos.cupoMaximo) < actual.cuposOcupados) {
        throw crearError(
            `El cupo no puede ser menor a los estudiantes ya matriculados (${actual.cuposOcupados})`,
            409
        );
    }

    const payload = { ...datos };
    if (payload.codigoSeccion) {
        payload.codigoSeccion = String(payload.codigoSeccion).trim();
        const duplicada = await Seccion.findOne({
            _id: { $ne: id },
            asignaturaId: payload.asignaturaId || actual.asignaturaId,
            periodoId: payload.periodoId || actual.periodoId,
            codigoSeccion: payload.codigoSeccion
        });
        if (duplicada) {
            throw crearError(`Ya existe la sección ${payload.codigoSeccion} para esta asignatura`, 409);
        }
    }

    await Seccion.findByIdAndUpdate(id, payload, { returnDocument: 'after', runValidators: true });
    return obtenerSeccionPorId(id);
};

const cambiarEstadoSeccion = async (id, activa) => {
    const seccion = await Seccion.findByIdAndUpdate(
        id,
        { activa: Boolean(activa) },
        { returnDocument: 'after', runValidators: true }
    );

    if (!seccion) {
        throw crearError('Sección no encontrada', 404);
    }

    return obtenerSeccionPorId(id);
};

module.exports = {
    obtenerSecciones,
    obtenerSeccionPorId,
    crearSeccion,
    actualizarSeccion,
    cambiarEstadoSeccion
};
