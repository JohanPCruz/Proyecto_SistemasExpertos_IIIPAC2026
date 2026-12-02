const Periodo = require('../models/Periodos');
const { crearError } = require('./service.helpers');

const validarFechasPeriodo = (datos) => {
    const inicioMat = new Date(datos.inicioMatricula);
    const finMat = new Date(datos.finMatricula);
    const limiteRetiro = new Date(datos.limiteRetiro);

    if (
        Number.isNaN(inicioMat.getTime()) ||
        Number.isNaN(finMat.getTime()) ||
        Number.isNaN(limiteRetiro.getTime())
    ) {
        throw crearError('Las fechas del período no son válidas', 400);
    }

    if (finMat < inicioMat) {
        throw crearError('La fecha de cierre de matrícula no puede ser anterior al inicio', 400);
    }

    if (limiteRetiro < inicioMat) {
        throw crearError('La fecha límite de retiro no puede ser anterior al inicio de matrícula', 400);
    }

    if (datos.maxCreditos !== undefined && (Number(datos.maxCreditos) < 1 || Number(datos.maxCreditos) > 30)) {
        throw crearError('El máximo de créditos debe estar entre 1 y 30', 400);
    }
};

const obtenerPeriodos = async () => {
    const periodos = await Periodo.find().sort({ inicioMatricula: -1 });
    return periodos;
};

const obtenerPeriodoActivo = async ({ requerirAbierto = false } = {}) => {
    let periodo = await Periodo.findOne({ estado: 'abierto' }).sort({ inicioMatricula: -1 });

    if (!periodo && !requerirAbierto) {
        periodo = await Periodo.findOne().sort({ inicioMatricula: -1 });
    }

    if (!periodo) {
        throw crearError(
            requerirAbierto
                ? 'No hay un período de matrícula abierto en este momento'
                : 'No hay períodos académicos registrados',
            409
        );
    }

    return periodo;
};

const obtenerPeriodoPorId = async (id) => {
    const periodo = await Periodo.findById(id);
    if (!periodo) {
        throw crearError('Período académico no encontrado', 404);
    }
    return periodo;
};

const crearPeriodo = async (datos) => {
    validarFechasPeriodo(datos);

    if (datos.estado === 'abierto' || datos.estado === undefined) {
        await Periodo.updateMany({ estado: 'abierto' }, { estado: 'cerrado' });
    }

    const nuevoPeriodo = await Periodo.create(datos);
    return nuevoPeriodo;
};

const actualizarPeriodo = async (id, datos) => {
    const actual = await Periodo.findById(id);
    if (!actual) {
        throw crearError('Período académico no encontrado', 404);
    }

    const combinado = {
        ...actual.toObject(),
        ...datos
    };
    validarFechasPeriodo(combinado);

    if (datos.estado === 'abierto' && actual.estado !== 'abierto') {
        await Periodo.updateMany({ _id: { $ne: id }, estado: 'abierto' }, { estado: 'cerrado' });
    }

    const periodoActualizado = await Periodo.findByIdAndUpdate(
        id,
        datos,
        { returnDocument: 'after', runValidators: true }
    );

    return periodoActualizado;
};

const cambiarEstadoPeriodo = async (id, estado) => {
    if (!['abierto', 'cerrado'].includes(estado)) {
        throw crearError('Estado inválido para el período (use abierto o cerrado)', 400);
    }

    if (estado === 'abierto') {
        await Periodo.updateMany({ _id: { $ne: id }, estado: 'abierto' }, { estado: 'cerrado' });
    }

    const periodo = await Periodo.findByIdAndUpdate(
        id,
        { estado },
        { returnDocument: 'after', runValidators: true }
    );

    if (!periodo) {
        throw crearError('Período académico no encontrado', 404);
    }

    return periodo;
};

module.exports = {
    obtenerPeriodos,
    obtenerPeriodoActivo,
    obtenerPeriodoPorId,
    crearPeriodo,
    actualizarPeriodo,
    cambiarEstadoPeriodo
};
