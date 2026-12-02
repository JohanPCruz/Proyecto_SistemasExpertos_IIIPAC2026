const Seccion = require('../models/Secciones');
const Periodo = require('../models/Periodos');
const Usuario = require('../models/usuarios');
const Matricula = require('../models/Matriculas');

const obtenerPeriodoReferencia = async (periodoId) => {
    if (periodoId) {
        return Periodo.findById(periodoId);
    }
    return Periodo.findOne().sort({ inicioMatricula: -1 });
};

const obtenerOcupacionSecciones = async (periodoId = null) => {
    const periodo = await obtenerPeriodoReferencia(periodoId);
    const filtro = periodo ? { periodoId: periodo._id } : {};

    const secciones = await Seccion.find(filtro)
        .populate('asignaturaId', 'codigo nombre creditos')
        .sort({ cuposOcupados: -1, codigoSeccion: 1 });

    const lista = [];
    for (let sec of secciones) {
        const cupoMaximo = Number(sec.cupoMaximo || 0);
        const cuposOcupados = Number(sec.cuposOcupados || 0);
        const porcentajeOcupacion = cupoMaximo > 0 ? Math.round((cuposOcupados / cupoMaximo) * 100) : 0;

        lista.push({
            _id: sec._id,
            codigoSeccion: sec.codigoSeccion,
            asignatura: sec.asignaturaId,
            docente: sec.docente,
            aula: sec.aula,
            cupoMaximo,
            cuposOcupados,
            cuposDisponibles: Math.max(0, cupoMaximo - cuposOcupados),
            porcentajeOcupacion,
            llena: cuposOcupados >= cupoMaximo,
            activa: sec.activa
        });
    }

    return lista;
};

const obtenerResumenAdmin = async (periodoId = null) => {
    const periodo = await obtenerPeriodoReferencia(periodoId);
    const ocupacion = await obtenerOcupacionSecciones(periodo ? periodo._id : null);

    const activas = [];
    let cuposOcupados = 0;
    let capacidadTotal = 0;
    let seccionesLlenas = 0;

    for (let s of ocupacion) {
        if (s.activa !== false) {
            activas.push(s);
            cuposOcupados += s.cuposOcupados;
            capacidadTotal += s.cupoMaximo;
            if (s.llena) {
                seccionesLlenas++;
            }
        }
    }

    const ocupacionPromedio = capacidadTotal > 0 ? Math.round((cuposOcupados / capacidadTotal) * 100) : 0;

    return {
        periodo,
        cuposOcupados,
        seccionesActivas: activas.length,
        seccionesLlenas,
        ocupacionPromedio,
        seccionesDestacadas: activas.slice(0, 5)
    };
};

const obtenerReportesGenerales = async (periodoId = null) => {
    const periodo = await obtenerPeriodoReferencia(periodoId);
    const ocupacion = await obtenerOcupacionSecciones(periodo ? periodo._id : null);

    const asignaturasMayorDemanda = [];
    for (let sec of ocupacion) {
        if (!sec.asignatura) continue;
        let existente = asignaturasMayorDemanda.find(
            (item) => String(item.asignaturaId) === String(sec.asignatura._id)
        );
        if (!existente) {
            existente = {
                asignaturaId: sec.asignatura._id,
                codigo: sec.asignatura.codigo,
                nombre: sec.asignatura.nombre,
                totalMatriculados: 0
            };
            asignaturasMayorDemanda.push(existente);
        }
        existente.totalMatriculados += sec.cuposOcupados;
    }
    asignaturasMayorDemanda.sort((a, b) => b.totalMatriculados - a.totalMatriculados);

    const filtroMatriculas = {
        estado: { $in: ['confirmada', 'modificada'] }
    };
    if (periodo) {
        filtroMatriculas.periodoId = periodo._id;
    }

    const matriculas = await Matricula.find(filtroMatriculas).select('estudianteId');
    const estudianteIds = [];
    for (let m of matriculas) {
        estudianteIds.push(m.estudianteId);
    }

    const estudiantes = await Usuario.find({ _id: { $in: estudianteIds } })
        .select('carreraId')
        .populate('carreraId', 'nombre codigo');

    const estudiantesPorCarrera = [];
    for (let est of estudiantes) {
        if (!est.carreraId) continue;
        let existente = estudiantesPorCarrera.find(
            (item) => String(item.carreraId) === String(est.carreraId._id)
        );
        if (!existente) {
            existente = {
                carreraId: est.carreraId._id,
                nombre: est.carreraId.nombre,
                codigo: est.carreraId.codigo,
                estudiantesMatriculados: 0
            };
            estudiantesPorCarrera.push(existente);
        }
        existente.estudiantesMatriculados += 1;
    }
    estudiantesPorCarrera.sort((a, b) => b.estudiantesMatriculados - a.estudiantesMatriculados);

    const seccionesLlenas = ocupacion.filter((s) => s.activa !== false && s.llena);

    return {
        periodo,
        asignaturasMayorDemanda: asignaturasMayorDemanda.slice(0, 10),
        estudiantesPorCarrera,
        seccionesLlenas
    };
};

module.exports = {
    obtenerOcupacionSecciones,
    obtenerResumenAdmin,
    obtenerReportesGenerales
};
