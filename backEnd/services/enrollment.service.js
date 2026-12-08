const Matricula = require('../models/Matriculas');
const HistorialMovimiento = require('../models/Hist-matr_retiros');
const Seccion = require('../models/Secciones');
const Usuario = require('../models/usuarios');
const Periodo = require('../models/Periodos');
const { crearError, hayChoqueHorario, POBLAR_PLANES, planDeCarrera } = require('./service.helpers');

const generarCodigoMatricula = (nombrePeriodo = '') => {
    const anio = new Date().getFullYear();
    const aleatorio = Math.floor(100000 + Math.random() * 900000);
    return `MAT-${anio}-${aleatorio}`;
};

const finDeDia = (fecha) => {
    const d = new Date(fecha);
    d.setHours(23, 59, 59, 999);
    return d;
};

const poblarMatricula = (consulta) => {
    return consulta
        .populate('periodoId', 'nombre fechaInicio fechaFin inicioMatricula finMatricula limiteRetiro maxCreditos estado')
        .populate({
            path: 'estudianteId',
            select: 'nombre apellido correo numeroCuenta carreraId',
            populate: { path: 'carreraId', select: 'nombre codigo' }
        })
        .populate({
            path: 'secciones',
            populate: { path: 'asignaturaId', select: 'codigo nombre creditos planes activa' }
        })
        .populate({
            path: 'seccionesSeleccionadas',
            populate: { path: 'asignaturaId', select: 'codigo nombre creditos planes activa' }
        })
        .populate({
            path: 'seccionesRetiradas',
            populate: { path: 'asignaturaId', select: 'codigo nombre creditos' }
        });
};

const incluyeId = (listaIds = [], idBuscado) => {
    const buscado = idBuscado && idBuscado._id ? idBuscado._id : idBuscado;
    for (let item of listaIds) {
        const valor = item && item._id ? item._id : item;
        if (String(valor) === String(buscado)) {
            return true;
        }
    }
    return false;
};

const calcularResumenReglas = (estudiante, periodo, seccionesMatriculadas = [], seccionesSeleccionadas = []) => {
    const aprobadas = estudiante.asignaturasAprobadas || [];
    const maxCreditos = Number(periodo.maxCreditos || 18);

    let creditosMatriculados = 0;
    for (let sec of seccionesMatriculadas) {
        creditosMatriculados += Number(sec.asignaturaId ? sec.asignaturaId.creditos : 0);
    }

    let creditosSeleccionados = 0;
    for (let sec of seccionesSeleccionadas) {
        creditosSeleccionados += Number(sec.asignaturaId ? sec.asignaturaId.creditos : 0);
    }

    const totalCreditosProyectados = creditosMatriculados + creditosSeleccionados;
    const vigentes = [...seccionesMatriculadas, ...seccionesSeleccionadas];

    const conflictosHorario = [];
    for (let i = 0; i < vigentes.length; i++) {
        for (let j = i + 1; j < vigentes.length; j++) {
            if (hayChoqueHorario(vigentes[i].horario, vigentes[j].horario)) {
                conflictosHorario.push({
                    seccionA: vigentes[i].codigoSeccion,
                    seccionB: vigentes[j].codigoSeccion
                });
            }
        }
    }

    let cuposDisponibles = true;
    for (let sec of seccionesSeleccionadas) {
        if (sec.activa === false || sec.cuposOcupados >= sec.cupoMaximo) {
            cuposDisponibles = false;
        }
    }

    let prerrequisitosCumplidos = true;
    for (let sec of seccionesSeleccionadas) {
        // Los requisitos dependen del plan de estudios de la carrera del estudiante
        const plan = planDeCarrera(sec.asignaturaId, estudiante.carreraId);
        if (!plan) {
            prerrequisitosCumplidos = false;
            continue;
        }
        for (let req of plan.prerrequisitos || []) {
            if (!incluyeId(aprobadas, req)) {
                prerrequisitosCumplidos = false;
            }
        }
    }

    return {
        maxCreditos,
        creditosMatriculados,
        creditosSeleccionados,
        totalCreditosProyectados,
        dentroDeLimiteCreditos: totalCreditosProyectados <= maxCreditos,
        sinChoquesHorario: conflictosHorario.length === 0,
        conflictosHorario,
        cuposDisponibles,
        prerrequisitosCumplidos
    };
};

const validarVentanaMatricula = (periodo) => {
    const ahora = new Date();
    const inicio = new Date(periodo.inicioMatricula);
    inicio.setHours(0, 0, 0, 0);
    if (ahora < inicio) {
        throw crearError('La matrícula de este período aún no ha iniciado', 409);
    }
    if (ahora > finDeDia(periodo.finMatricula)) {
        throw crearError('El plazo de matrícula de este período ya cerró', 409);
    }
};

const validarSeccionParaEstudiante = (seccion, estudiante, periodo, seccionesVigentes) => {
    if (!periodo || periodo.estado !== 'abierto') {
        throw crearError('El período de matrícula no está abierto', 409);
    }

    validarVentanaMatricula(periodo);    

    if (!seccion || seccion.activa === false) {
        throw crearError('La sección seleccionada no está activa', 409);
    }

    const idPeriodoSeccion = seccion.periodoId && seccion.periodoId._id ? seccion.periodoId._id : seccion.periodoId;
    if (String(idPeriodoSeccion) !== String(periodo._id)) {
        throw crearError('La sección no pertenece al período activo', 409);
    }

    const asignatura = seccion.asignaturaId;
    if (!asignatura || asignatura.activa === false) {
        throw crearError('La asignatura de esta sección no está activa', 409);
    }

    // Solo se matriculan asignaturas del plan de estudios de la carrera del estudiante
    const plan = planDeCarrera(asignatura, estudiante.carreraId);
    if (!plan) {
        throw crearError(`La asignatura ${asignatura.codigo} no pertenece al plan de estudios de tu carrera`, 409);
    }

    if (seccion.cuposOcupados >= seccion.cupoMaximo) {
        throw crearError(`La sección ${asignatura.codigo} (${seccion.codigoSeccion}) no tiene cupos disponibles`, 409);
    }

    for (let vigente of seccionesVigentes) {
        if (String(vigente._id) === String(seccion._id)) {
            throw crearError('Ya tienes esta sección en tu matrícula o selección provisional', 409);
        }
        const idAsigVigente = vigente.asignaturaId && vigente.asignaturaId._id ? vigente.asignaturaId._id : vigente.asignaturaId;
        if (String(idAsigVigente) === String(asignatura._id)) {
            throw crearError(`Ya tienes una sección de ${asignatura.codigo} en tu matrícula o selección`, 409);
        }
    }

    const aprobadas = estudiante.asignaturasAprobadas || [];
    if (incluyeId(aprobadas, asignatura._id)) {
        throw crearError(`Ya aprobaste la asignatura ${asignatura.codigo}`, 409);
    }

    const faltantes = [];
    for (let req of plan.prerrequisitos || []) {
        if (!incluyeId(aprobadas, req)) {
            faltantes.push(req.codigo || req);
        }
    }
    if (faltantes.length > 0) {
        throw crearError('No cumples los prerrequisitos requeridos: ' + faltantes.join(', '), 409);
    }

    let creditosActuales = 0;
    for (let sec of seccionesVigentes) {
        creditosActuales += Number(sec.asignaturaId ? sec.asignaturaId.creditos : 0);
    }
    const maxCreditos = Number(periodo.maxCreditos || 18);
    if (creditosActuales + Number(asignatura.creditos) > maxCreditos) {
        throw crearError(`Superas el límite máximo de ${maxCreditos} UV`, 409);
    }

    for (let vigente of seccionesVigentes) {
        if (hayChoqueHorario(vigente.horario, seccion.horario)) {
            const cod = vigente.asignaturaId ? vigente.asignaturaId.codigo : 'otra asignatura';
            throw crearError(`Existe choque de horario con ${cod} (sección ${vigente.codigoSeccion})`, 409);
        }
    }
};

const cargarSeccionesConAsignatura = async (ids = []) => {
    if (!ids || ids.length === 0) return [];
    return Seccion.find({ _id: { $in: ids } }).populate({
        path: 'asignaturaId',
        populate: POBLAR_PLANES
    });
};

const obtenerMatriculaActual = async (estudianteId) => {
    const periodo = await Periodo.findOne().sort({ inicioMatricula: -1 });
    if (!periodo) {
        throw crearError('No hay períodos académicos registrados', 404);
    }

    const estudiante = await Usuario.findById(estudianteId).select('asignaturasAprobadas carreraId');
    if (!estudiante) {
        throw crearError('Estudiante no encontrado', 404);
    }

    const matricula = await poblarMatricula(
        Matricula.findOne({ estudianteId, periodoId: periodo._id })
    );

    const reglas = calcularResumenReglas(
        estudiante,
        periodo,
        matricula ? matricula.secciones : [],
        matricula ? matricula.seccionesSeleccionadas : []
    );

    return {
        periodo,
        matricula,
        reglas
    };
};

const agregarASeleccion = async (estudianteId, seccionId) => {
    const periodo = await Periodo.findOne({ estado: 'abierto' }).sort({ inicioMatricula: -1 });
    if (!periodo) {
        throw crearError('El período de matrícula está cerrado', 409);
    }

    const estudiante = await Usuario.findById(estudianteId).select('asignaturasAprobadas carreraId');
    if (!estudiante) {
        throw crearError('Estudiante no encontrado', 404);
    }

    const seccion = await Seccion.findById(seccionId).populate({
        path: 'asignaturaId',
        populate: POBLAR_PLANES
    });
    if (!seccion) {
        throw crearError('Sección no encontrada', 404);
    }

    let matricula = await Matricula.findOne({ estudianteId, periodoId: periodo._id });
    const idsVigentes = matricula
        ? [...(matricula.secciones || []), ...(matricula.seccionesSeleccionadas || [])]
        : [];
    const seccionesVigentes = await cargarSeccionesConAsignatura(idsVigentes);

    validarSeccionParaEstudiante(seccion, estudiante, periodo, seccionesVigentes);

    if (!matricula) {
        await Matricula.create({
            estudianteId,
            periodoId: periodo._id,
            estado: 'provisional',
            totalCreditos: 0,
            secciones: [],
            seccionesSeleccionadas: [seccion._id],
            seccionesRetiradas: []
        });
    } else {
        matricula.seccionesSeleccionadas.push(seccion._id);
        await matricula.save();
    }

    return obtenerMatriculaActual(estudianteId);
};

const quitarDeSeleccion = async (estudianteId, seccionId) => {
    const periodo = await Periodo.findOne().sort({ inicioMatricula: -1 });
    if (!periodo) {
        throw crearError('No hay período académico activo', 404);
    }

    const matricula = await Matricula.findOne({ estudianteId, periodoId: periodo._id });
    if (!matricula) {
        throw crearError('No tienes una selección provisional activa', 404);
    }

    const nuevasSeleccionadas = [];
    let encontrada = false;
    for (let id of matricula.seccionesSeleccionadas || []) {
        if (String(id) === String(seccionId)) {
            encontrada = true;
        } else {
            nuevasSeleccionadas.push(id);
        }
    }

    if (!encontrada) {
        throw crearError('La sección no se encuentra en tu selección provisional', 404);
    }

    matricula.seccionesSeleccionadas = nuevasSeleccionadas;
    await matricula.save();

    return obtenerMatriculaActual(estudianteId);
};

const confirmarMatricula = async (estudianteId, seccionIds = null) => {
    const periodo = await Periodo.findOne({ estado: 'abierto' }).sort({ inicioMatricula: -1 });
    if (!periodo) {
        throw crearError('No se puede confirmar matrícula porque el período está cerrado', 409);
    }

    const estudiante = await Usuario.findById(estudianteId).select('asignaturasAprobadas carreraId');
    if (!estudiante) {
        throw crearError('Estudiante no encontrado', 404);
    }

    let matricula = await Matricula.findOne({ estudianteId, periodoId: periodo._id });

    let idsAConfirmar = [];
    if (Array.isArray(seccionIds) && seccionIds.length > 0) {
        for (let id of seccionIds) {
            if (!idsAConfirmar.includes(String(id))) {
                idsAConfirmar.push(String(id));
            }
        }
    } else if (matricula && matricula.seccionesSeleccionadas && matricula.seccionesSeleccionadas.length > 0) {
        for (let id of matricula.seccionesSeleccionadas) {
            idsAConfirmar.push(String(id));
        }
    }

    if (idsAConfirmar.length === 0) {
        throw crearError('No hay asignaturas seleccionadas para confirmar', 400);
    }

    const seccionesNuevas = await cargarSeccionesConAsignatura(idsAConfirmar);
    if (seccionesNuevas.length !== idsAConfirmar.length) {
        throw crearError('Una o más secciones seleccionadas no existen', 404);
    }

    const acumuladas = matricula && matricula.secciones && matricula.secciones.length > 0
        ? await cargarSeccionesConAsignatura(matricula.secciones)
        : [];

    for (let seccion of seccionesNuevas) {
        validarSeccionParaEstudiante(seccion, estudiante, periodo, acumuladas);
        acumuladas.push(seccion);
    }

    // Reserva de cupo evitando sobreasignación
    const reservadas = [];
    try {
        for (let seccion of seccionesNuevas) {
            const actualizada = await Seccion.findOneAndUpdate(
                {
                    _id: seccion._id,
                    activa: true,
                    cuposOcupados: { $lt: seccion.cupoMaximo }
                },
                { $inc: { cuposOcupados: 1 } },
                { returnDocument: 'after' }
            );

            if (!actualizada) {
                throw crearError(
                    `No quedan cupos disponibles en ${seccion.asignaturaId.codigo} (sección ${seccion.codigoSeccion})`,
                    409
                );
            }

            reservadas.push(seccion);
        }
    } catch (error) {
        for (let seccionRevertir of reservadas) {
            await Seccion.findByIdAndUpdate(seccionRevertir._id, {
                $inc: { cuposOcupados: -1 }
            });
        }
        throw error;
    }

    let totalCreditos = 0;
    for (let sec of acumuladas) {
        totalCreditos += Number(sec.asignaturaId ? sec.asignaturaId.creditos : 0);
    }

    const ahora = new Date();
    if (!matricula) {
        const idsSecciones = [];
        for (let s of seccionesNuevas) {
            idsSecciones.push(s._id);
        }

        matricula = await Matricula.create({
            codigoMatricula: generarCodigoMatricula(periodo.nombre),
            estudianteId,
            periodoId: periodo._id,
            secciones: idsSecciones,
            seccionesSeleccionadas: [],
            seccionesRetiradas: [],
            totalCreditos,
            estado: 'confirmada',
            fechaConfirmacion: ahora
        });
    } else {
        if (!matricula.codigoMatricula) {
            matricula.codigoMatricula = generarCodigoMatricula(periodo.nombre);
        }
        if (!matricula.fechaConfirmacion) {
            matricula.fechaConfirmacion = ahora;
        }

        for (let sec of seccionesNuevas) {
            matricula.secciones.push(sec._id);
            matricula.seccionesRetiradas = (matricula.seccionesRetiradas || []).filter(
                (id) => String(id) !== String(sec._id)
            );
        }

        matricula.seccionesSeleccionadas = (matricula.seccionesSeleccionadas || []).filter(
            (id) => !idsAConfirmar.includes(String(id))
        );
        matricula.totalCreditos = totalCreditos;
        matricula.estado = (matricula.seccionesRetiradas && matricula.seccionesRetiradas.length > 0)
            ? 'modificada'
            : 'confirmada';

        await matricula.save();
    }

    for (let seccion of seccionesNuevas) {
        await HistorialMovimiento.create({
            matriculaId: matricula._id,
            estudianteId,
            seccionId: seccion._id,
            accion: 'matricular',
            motivo: 'Confirmación de matrícula',
            realizadoPor: estudianteId
        });
    }

    return poblarMatricula(Matricula.findById(matricula._id));
};

const retirarAsignatura = async (matriculaId, estudianteId, seccionId, motivo = '') => {
    const matricula = await Matricula.findById(matriculaId);
    if (!matricula) {
        throw crearError('Matrícula no encontrada', 404);
    }

    if (String(matricula.estudianteId) !== String(estudianteId)) {
        throw crearError('No tienes permiso para modificar esta matrícula', 403);
    }

    const periodo = await Periodo.findById(matricula.periodoId);
    if (!periodo) {
        throw crearError('Período académico no encontrado', 404);
    }

    if (new Date() > finDeDia(periodo.limiteRetiro)) {
        throw crearError('El plazo permitido para retirar asignaturas ha vencido', 409);
    }

    let estabaMatriculada = false;
    const nuevasSecciones = [];
    for (let id of matricula.secciones || []) {
        if (String(id) === String(seccionId)) {
            estabaMatriculada = true;
        } else {
            nuevasSecciones.push(id);
        }
    }

    if (!estabaMatriculada) {
        throw crearError('La sección no está matriculada actualmente', 404);
    }

    matricula.secciones = nuevasSecciones;
    if (!incluyeId(matricula.seccionesRetiradas || [], seccionId)) {
        matricula.seccionesRetiradas.push(seccionId);
    }

    await Seccion.findOneAndUpdate(
        { _id: seccionId, cuposOcupados: { $gt: 0 } },
        { $inc: { cuposOcupados: -1 } }
    );

    const seccionesRestantes = await cargarSeccionesConAsignatura(matricula.secciones);
    let totalCreditos = 0;
    for (let sec of seccionesRestantes) {
        totalCreditos += Number(sec.asignaturaId ? sec.asignaturaId.creditos : 0);
    }

    matricula.totalCreditos = totalCreditos;
    matricula.estado = seccionesRestantes.length > 0 ? 'modificada' : 'cancelada';

    await matricula.save();

    await HistorialMovimiento.create({
        matriculaId: matricula._id,
        estudianteId,
        seccionId,
        accion: 'retirar',
        motivo: (motivo || 'Retiro voluntario del estudiante').trim(),
        realizadoPor: estudianteId
    });

    return poblarMatricula(Matricula.findById(matricula._id));
};

const obtenerComprobante = async (matriculaId, usuarioSolicitante) => {
    const matricula = await poblarMatricula(Matricula.findById(matriculaId));
    if (!matricula) {
        throw crearError('Comprobante de matrícula no encontrado', 404);
    }

    const solicitanteId = usuarioSolicitante._id || usuarioSolicitante.id;
    const idEstMatricula = matricula.estudianteId._id || matricula.estudianteId;
    if (
        usuarioSolicitante.rol !== 'admin' &&
        String(idEstMatricula) !== String(solicitanteId)
    ) {
        throw crearError('No tienes permiso para consultar este comprobante', 403);
    }

    if (matricula.estado === 'provisional') {
        throw crearError('La matrícula aún no ha sido confirmada', 409);
    }

    return matricula;
};

const obtenerMovimientos = async (estudianteId) => {
    const movimientos = await HistorialMovimiento.find({ estudianteId })
        .populate({
            path: 'seccionId',
            select: 'codigoSeccion asignaturaId',
            populate: { path: 'asignaturaId', select: 'codigo nombre creditos' }
        })
        .populate('realizadoPor', 'nombre apellido rol')
        .sort({ createdAt: -1 });

    return movimientos;
};

module.exports = {
    obtenerMatriculaActual,
    agregarASeleccion,
    quitarDeSeleccion,
    confirmarMatricula,
    retirarAsignatura,
    obtenerComprobante,
    obtenerMovimientos
};
