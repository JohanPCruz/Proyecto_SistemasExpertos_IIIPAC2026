const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const Carrera = require('./models/Carrera');
const Usuario = require('./models/usuarios');
const Periodo = require('./models/Periodos');
const Asignatura = require('./models/Asignaturas');
const Seccion = require('./models/Secciones');
const Matricula = require('./models/Matriculas');
const HistorialMovimiento = require('./models/Hist-matr_retiros');

async function poblarBaseDatos() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Conectado a MongoDB para cargar datos de prueba...');

        await Promise.all([
            HistorialMovimiento.deleteMany({}),
            Matricula.deleteMany({}),
            Seccion.deleteMany({}),
            Asignatura.deleteMany({}),
            Periodo.deleteMany({}),
            Usuario.deleteMany({}),
            Carrera.deleteMany({})
        ]);

        const carreras = await Carrera.insertMany([
            { nombre: 'Ingeniería en Sistemas', codigo: 'IS', descripcion: 'Facultad de Ingeniería' },
            { nombre: 'Matemática', codigo: 'MM', descripcion: 'Escuela de Matemática' },
            { nombre: 'Filosofía', codigo: 'FF', descripcion: 'Facultad de Humanidades' },
            { nombre: 'Ciencias Sociales', codigo: 'SC', descripcion: 'Facultad de Ciencias Sociales' },
            { nombre: 'Ingeniería Industrial', codigo: 'II', descripcion: 'Facultad de Ingeniería' },
            { nombre: 'Ingeniería Civil', codigo: 'IC', descripcion: 'Facultad de Ingeniería' }
        ]);

        const [carIS, carMM, carFF, carSC] = carreras;

        const periodo = await Periodo.create({
            nombre: 'III PAC 2026',
            fechaInicio: new Date('2026-12-16'),
            fechaFin: new Date('2027-03-15'),
            inicioMatricula: new Date('2026-11-25'),
            finMatricula: new Date('2026-12-15'),
            limiteRetiro: new Date('2026-12-28'),
            maxCreditos: 18,
            estado: 'abierto'
        });

        // Asignaturas base (historial aprobado)
        const mm110 = await Asignatura.create({ codigo: 'MM-110', nombre: 'Matemática I', creditos: 5, carreraId: carMM._id });
        const mm201 = await Asignatura.create({ codigo: 'MM-201', nombre: 'Cálculo I', creditos: 5, prerrequisitos: [mm110._id], carreraId: carMM._id });
        const is110 = await Asignatura.create({ codigo: 'IS-110', nombre: 'Introducción a la Ingeniería en Sistemas', creditos: 3, carreraId: carIS._id });
        const is210 = await Asignatura.create({ codigo: 'IS-210', nombre: 'Programación I', creditos: 4, prerrequisitos: [is110._id], carreraId: carIS._id });
        const is310 = await Asignatura.create({ codigo: 'IS-310', nombre: 'Programación II', creditos: 4, prerrequisitos: [is210._id], carreraId: carIS._id });

        // Asignaturas ofertadas
        const is410 = await Asignatura.create({
            codigo: 'IS-410',
            nombre: 'Programación Orientada a Objetos',
            creditos: 4,
            descripcion: 'Principios de POO y diseño modular',
            prerrequisitos: [is310._id],
            carreraId: carIS._id
        });
        const is411 = await Asignatura.create({
            codigo: 'IS-411',
            nombre: 'Algoritmos y Estructuras de Datos',
            creditos: 4,
            descripcion: 'Estructuras lineales y no lineales',
            prerrequisitos: [is310._id],
            carreraId: carIS._id
        });
        const is501 = await Asignatura.create({
            codigo: 'IS-501',
            nombre: 'Bases de Datos I',
            creditos: 4,
            descripcion: 'Modelo relacional y SQL',
            prerrequisitos: [is410._id],
            carreraId: carIS._id
        });
        const mm202 = await Asignatura.create({
            codigo: 'MM-202',
            nombre: 'Cálculo II',
            creditos: 5,
            descripcion: 'Técnicas de integración y series',
            prerrequisitos: [mm201._id],
            carreraId: carMM._id
        });
        const mm211 = await Asignatura.create({
            codigo: 'MM-211',
            nombre: 'Vectores y Matrices',
            creditos: 3,
            descripcion: 'Álgebra lineal',
            prerrequisitos: [mm110._id],
            carreraId: carMM._id
        });
        const sc101 = await Asignatura.create({
            codigo: 'SC-101',
            nombre: 'Sociología',
            creditos: 4,
            descripcion: 'Formación general sociológica',
            prerrequisitos: [],
            carreraId: carSC._id
        });
        const ff101 = await Asignatura.create({
            codigo: 'FF-101',
            nombre: 'Filosofía',
            creditos: 4,
            descripcion: 'Formación general humanística',
            prerrequisitos: [],
            carreraId: carFF._id
        });

        const diasLuJu = ['Lu', 'Ma', 'Mi', 'Ju'];
        const horarioLuJu = (inicio, fin) => diasLuJu.map((dia) => ({ dia, horaInicio: inicio, horaFin: fin }));
        const horarioMaJu = (inicio, fin) => ['Ma', 'Ju'].map((dia) => ({ dia, horaInicio: inicio, horaFin: fin }));

        const secSc0700 = await Seccion.create({
            asignaturaId: sc101._id,
            periodoId: periodo._id,
            codigoSeccion: '0700',
            docente: 'Lic. Karla Medina',
            horario: horarioLuJu('07:00', '08:00'),
            aula: 'C2-110',
            cupoMaximo: 40,
            cuposOcupados: 1
        });
        const secIs410 = await Seccion.create({
            asignaturaId: is410._id,
            periodoId: periodo._id,
            codigoSeccion: '0900',
            docente: 'Ing. Roberto Castillo',
            horario: horarioLuJu('09:00', '10:00'),
            aula: 'B2-301',
            cupoMaximo: 30,
            cuposOcupados: 1
        });
        const secMm202M = await Seccion.create({
            asignaturaId: mm202._id,
            periodoId: periodo._id,
            codigoSeccion: '0900',
            docente: 'Lic. Sandra Rivera',
            horario: horarioLuJu('09:00', '10:00'),
            aula: 'F1-110',
            cupoMaximo: 45,
            cuposOcupados: 30
        });
        await Seccion.create({
            asignaturaId: mm202._id,
            periodoId: periodo._id,
            codigoSeccion: '1400',
            docente: 'Lic. Mario Euceda',
            horario: horarioLuJu('14:00', '15:00'),
            aula: 'F1-112',
            cupoMaximo: 45,
            cuposOcupados: 39
        });
        const secIs411Ok = await Seccion.create({
            asignaturaId: is411._id,
            periodoId: periodo._id,
            codigoSeccion: '1000',
            docente: 'Ing. Patricia Zelaya',
            horario: horarioLuJu('10:00', '11:00'),
            aula: 'B2-305',
            cupoMaximo: 30,
            cuposOcupados: 18
        });
        await Seccion.create({
            asignaturaId: is411._id,
            periodoId: periodo._id,
            codigoSeccion: '1600',
            docente: 'Ing. Óscar Valladares',
            horario: horarioLuJu('16:00', '17:00'),
            aula: 'B2-305',
            cupoMaximo: 30,
            cuposOcupados: 30
        });
        await Seccion.create({
            asignaturaId: is501._id,
            periodoId: periodo._id,
            codigoSeccion: '1100',
            docente: 'Ing. Diana Aguilar',
            horario: horarioLuJu('11:00', '12:00'),
            aula: 'B2-401',
            cupoMaximo: 25,
            cuposOcupados: 10
        });
        const secMm211 = await Seccion.create({
            asignaturaId: mm211._id,
            periodoId: periodo._id,
            codigoSeccion: '1300',
            docente: 'Lic. Jorge Andino',
            horario: horarioMaJu('13:00', '14:30'),
            aula: 'F1-204',
            cupoMaximo: 45,
            cuposOcupados: 1
        });
        await Seccion.create({
            asignaturaId: ff101._id,
            periodoId: periodo._id,
            codigoSeccion: '1800',
            docente: 'Lic. Irma Sauceda',
            horario: horarioLuJu('18:00', '19:00'),
            aula: 'C3-207',
            cupoMaximo: 50,
            cuposOcupados: 21
        });

        const hashAdmin = await bcrypt.hash('Admin2026', 10);
        const hashEst = await bcrypt.hash('Estudiante2026', 10);

        await Usuario.create({
            nombre: 'Administrador',
            apellido: 'Académico',
            correo: 'admin@unah.hn',
            numeroCuenta: '00000000001',
            passwordHash: hashAdmin,
            rol: 'admin',
            activo: true
        });

        const maria = await Usuario.create({
            nombre: 'María José',
            apellido: 'Ramírez Flores',
            correo: 'mjramirez@unah.hn',
            numeroCuenta: '20231000123',
            passwordHash: hashEst,
            carreraId: carIS._id,
            rol: 'estudiante',
            telefono: '9999-0000',
            correoPersonal: 'mjramirez.personal@gmail.com',
            activo: true,
            asignaturasAprobadas: [mm110._id, mm201._id, is110._id, is210._id, is310._id]
        });

        await Usuario.create({
            nombre: 'Kevin Alexander',
            apellido: 'Mejía Cruz',
            correo: 'kmejia@unah.hn',
            numeroCuenta: '20221002456',
            passwordHash: hashEst,
            carreraId: carIS._id,
            rol: 'estudiante',
            telefono: '9888-1122',
            activo: true,
            asignaturasAprobadas: [mm110._id, mm201._id, is110._id, is210._id, is310._id]
        });

        const matriculaMaria = await Matricula.create({
            codigoMatricula: 'MAT-2026-004821',
            estudianteId: maria._id,
            periodoId: periodo._id,
            secciones: [secIs410._id, secMm211._id, secSc0700._id],
            seccionesSeleccionadas: [secIs411Ok._id],
            seccionesRetiradas: [],
            totalCreditos: 11,
            estado: 'confirmada',
            fechaConfirmacion: new Date('2026-11-28T14:14:00Z')
        });

        await HistorialMovimiento.insertMany([
            {
                matriculaId: matriculaMaria._id,
                estudianteId: maria._id,
                seccionId: secIs410._id,
                accion: 'matricular',
                motivo: 'Confirmación de matrícula',
                realizadoPor: maria._id
            },
            {
                matriculaId: matriculaMaria._id,
                estudianteId: maria._id,
                seccionId: secMm211._id,
                accion: 'matricular',
                motivo: 'Confirmación de matrícula',
                realizadoPor: maria._id
            },
            {
                matriculaId: matriculaMaria._id,
                estudianteId: maria._id,
                seccionId: secSc0700._id,
                accion: 'matricular',
                motivo: 'Confirmación de matrícula',
                realizadoPor: maria._id
            }
        ]);

        console.log('Datos semilla cargados correctamente en matricula_unah');
        await mongoose.disconnect();
    } catch (error) {
        console.error('Error en seed:', error);
        process.exit(1);
    }
}

poblarBaseDatos();
