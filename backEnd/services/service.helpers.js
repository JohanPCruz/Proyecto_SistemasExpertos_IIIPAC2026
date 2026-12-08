const crearError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const aMinutos = (hhmm) => {
    if (!hhmm || typeof hhmm !== 'string') return null;
    const partes = hhmm.split(':');
    if (partes.length !== 2) return null;

    const horas = Number(partes[0]);
    const minutos = Number(partes[1]);
    if (isNaN(horas) || isNaN(minutos)) return null;

    return horas * 60 + minutos;
};

const hayChoqueHorario = (horarioA = [], horarioB = []) => {
    for (let bloqueA of horarioA) {
        const inicioA = aMinutos(bloqueA.horaInicio);
        const finA = aMinutos(bloqueA.horaFin);
        if (inicioA === null || finA === null) continue;

        for (let bloqueB of horarioB) {
            if (bloqueA.dia !== bloqueB.dia) continue;
            const inicioB = aMinutos(bloqueB.horaInicio);
            const finB = aMinutos(bloqueB.horaFin);
            if (inicioB === null || finB === null) continue;

            if (inicioA < finB && inicioB < finA) {
                return true;
            }
        }
    }
    return false;
};

const validarBloquesHorario = (horario = []) => {
    if (!Array.isArray(horario) || horario.length === 0) {
        throw crearError('Debe indicar al menos un bloque de horario', 400);
    }

    const diasValidos = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'];
    for (let bloque of horario) {
        if (!diasValidos.includes(bloque.dia)) {
            throw crearError('Día de horario inválido: ' + bloque.dia, 400);
        }
        const inicio = aMinutos(bloque.horaInicio);
        const fin = aMinutos(bloque.horaFin);
        if (inicio === null || fin === null || fin <= inicio) {
            throw crearError('La hora de fin debe ser mayor que la hora de inicio', 400);
        }
    }
};

// ---------------------------------------------------------
// Planes de estudio: una asignatura puede estar en varias carreras
// ---------------------------------------------------------

const idDe = (valor) => (valor && valor._id ? valor._id : valor);

// Rutas para poblar la carrera y los requisitos de cada plan
const POBLAR_PLANES = [
    { path: 'planes.carreraId', select: 'nombre codigo' },
    { path: 'planes.prerrequisitos', select: 'codigo nombre creditos' }
];

// Devuelve el plan (período y requisitos) de la asignatura para una carrera, o null si no pertenece
const planDeCarrera = (asignatura, carreraId) => {
    if (!asignatura || !carreraId) return null;
    for (let plan of asignatura.planes || []) {
        if (String(idDe(plan.carreraId)) === String(idDe(carreraId))) {
            return plan;
        }
    }
    return null;
};

// Vista de la asignatura desde la carrera de un estudiante:
// "prerrequisitos" y "periodoPlan" pasan a ser los de su plan de estudios
const asignaturaParaCarrera = (asignatura, carreraId) => {
    if (!asignatura) return asignatura;
    const obj = asignatura.toObject ? asignatura.toObject() : { ...asignatura };
    const plan = planDeCarrera(obj, carreraId);
    obj.perteneceAlPlan = Boolean(plan);
    obj.periodoPlan = plan ? plan.periodo : null;
    obj.prerrequisitos = plan ? plan.prerrequisitos || [] : [];
    return obj;
};

module.exports = {
    crearError,
    aMinutos,
    hayChoqueHorario,
    validarBloquesHorario,
    idDe,
    POBLAR_PLANES,
    planDeCarrera,
    asignaturaParaCarrera
};
