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

const { carreras: PLANES } = require('./data/planes-estudio');

// ---------------------------------------------------------
// Datos auxiliares para generar la oferta (todo ficticio)
// ---------------------------------------------------------

const HORAS = ['07:00', '08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
const DIAS = ['Lu', 'Ma', 'Mi', 'Ju'];

const NOMBRES = ['Karla', 'Roberto', 'Sandra', 'Mario', 'Patricia', 'Óscar', 'Diana', 'Héctor', 'Lorena', 'Julio',
    'Carmen', 'Ernesto', 'Gloria', 'Walter', 'Rocío', 'Fausto', 'Iris', 'Germán', 'Silvia', 'Rubén'];
const APELLIDOS = ['Medina', 'Castillo', 'Rivera', 'Euceda', 'Zelaya', 'Valladares', 'Aguilar', 'Banegas', 'Cálix',
    'Maradiaga', 'Ordóñez', 'Pineda', 'Sevilla', 'Andino', 'Flores', 'Murillo', 'Espinal', 'Barahona', 'Cáceres', 'Lanza'];

// Edificio según el departamento del código de la asignatura
const EDIFICIOS = {
    ISC: 'B2', IE: 'B2', DIA: 'C2', CDE: 'A2', DAE: 'C1', DET: 'C1', CE: 'C1', CF: 'C1', CPE: 'C1', AGE: 'C1',
    QI: 'VS3', MM: 'F1', FS: 'F2', BI: 'J1', EG: 'C3', IN: 'C3', FF: 'C3', SC: 'C3', HH: 'C3'
};

const TITULOS = { ISC: 'Ing.', IE: 'Ing.', DIA: 'Ing.', QI: 'Dra.', CDE: 'Abog.' };

// Nombres para los estudiantes generados (ficticios)
const NOMBRES_EST = ['Ana', 'Luis', 'Valeria', 'Jorge', 'Camila', 'Andrés', 'Mariela', 'Diego', 'Paola', 'Fernando',
    'Alejandra', 'Josué', 'Melissa', 'Cristian', 'Nicole', 'Eduardo', 'Gabriela', 'Kevin', 'Daniela', 'Marco',
    'Allison', 'Bryan', 'Karen', 'Elvin', 'Yessica', 'Jonathan', 'Michelle', 'Edwin', 'Lourdes', 'Wilmer',
    'Cindy', 'Henry', 'Dayana', 'Raúl', 'Tatiana', 'Gerson', 'Ingrid', 'Erick', 'Nahomi', 'Samuel'];
const APELLIDOS_EST = ['Martínez', 'López', 'Hernández', 'García', 'Rodríguez', 'Mejía', 'Reyes', 'Cruz', 'Sánchez',
    'Rivera', 'Flores', 'Gómez', 'Ramos', 'Ortiz', 'Mendoza', 'Velásquez', 'Paz', 'Amador', 'Fúnez', 'Bonilla',
    'Zúniga', 'Matute', 'Osorto', 'Padilla', 'Interiano', 'Galeas', 'Midence', 'Tróchez', 'Bustillo', 'Alvarado'];

// Generador pseudoaleatorio con semilla fija: el seed produce siempre los mismos datos
let semillaAzar = 20261206;
const azar = () => {
    semillaAzar = (semillaAzar * 1103515245 + 12345) % 2147483648;
    return semillaAzar / 2147483648;
};
const elegir = (lista) => lista[Math.floor(azar() * lista.length)];
const entero = (min, max) => min + Math.floor(azar() * (max - min + 1));
const sinTildes = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

let contadorDocente = 0;
const nuevoDocente = (codigo) => {
    const depto = codigo.split('-')[0];
    const titulo = TITULOS[depto] || 'Lic.';
    const i = contadorDocente++;
    return `${titulo} ${NOMBRES[i % NOMBRES.length]} ${APELLIDOS[(i * 7 + 3) % APELLIDOS.length]}`;
};

let contadorAula = 0;
const nuevaAula = (codigo) => {
    const depto = codigo.split('-')[0];
    return `${EDIFICIOS[depto] || 'D1'}-${101 + (contadorAula++ % 40)}`;
};

const horaMas = (hhmm, horas) => {
    const h = Number(hhmm.split(':')[0]) + horas;
    return `${String(h).padStart(2, '0')}:00`;
};

// Índices de HORAS que ocupa una sección: 1 hora, o 2 seguidas para asignaturas de 8 UV
const bloquesDe = (inicio, duracion) => {
    const lista = [inicio];
    if (duracion === 2) {
        const siguiente = inicio + 1;
        if (siguiente >= HORAS.length || horaMas(HORAS[inicio], 1) !== HORAS[siguiente]) return null;
        lista.push(siguiente);
    }
    return lista;
};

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
        // Índices nuevos del modelo (por ejemplo planes.carreraId)
        await Asignatura.syncIndexes();

        // ---------------------------------------------------------
        // Carreras
        // ---------------------------------------------------------
        const carrerasPorCodigo = {};
        for (let plan of PLANES) {
            carrerasPorCodigo[plan.codigo] = await Carrera.create({
                nombre: plan.nombre,
                codigo: plan.codigo,
                descripcion: plan.descripcion
            });
        }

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

        // ---------------------------------------------------------
        // Asignaturas: una sola por código, con un plan por cada carrera que la incluye
        // ---------------------------------------------------------
        const catalogo = {}; // codigo -> { nombre, creditos, planes: [{ carrera, periodo, requisitos }] }
        for (let plan of PLANES) {
            for (let bloque of plan.periodos) {
                for (let [codigo, nombre, creditos, requisitos] of bloque.asignaturas) {
                    if (!catalogo[codigo]) {
                        catalogo[codigo] = { nombre, creditos, planes: [] };
                    }
                    catalogo[codigo].planes.push({ carrera: plan.codigo, periodo: bloque.periodo, requisitos });
                }
            }
        }

        const asignaturas = {}; // codigo -> documento
        for (let [codigo, datos] of Object.entries(catalogo)) {
            asignaturas[codigo] = await Asignatura.create({
                codigo,
                nombre: datos.nombre,
                creditos: datos.creditos,
                planes: datos.planes.map((p) => ({
                    carreraId: carrerasPorCodigo[p.carrera]._id,
                    periodo: p.periodo,
                    prerrequisitos: []
                }))
            });
        }

        // Segunda pasada: requisitos de cada plan, ahora que todas las asignaturas existen
        for (let [codigo, datos] of Object.entries(catalogo)) {
            const doc = asignaturas[codigo];
            doc.planes = datos.planes.map((p) => ({
                carreraId: carrerasPorCodigo[p.carrera]._id,
                periodo: p.periodo,
                prerrequisitos: p.requisitos.map((req) => {
                    if (!asignaturas[req]) {
                        throw new Error(`Requisito ${req} de ${codigo} (${p.carrera}) no existe en el catálogo`);
                    }
                    return asignaturas[req]._id;
                })
            }));
            await doc.save();
        }

        // ---------------------------------------------------------
        // Secciones del III PAC 2026
        // Dentro de un mismo período de un plan no hay choques de horario.
        // Las asignaturas compartidas reutilizan una sección si su hora está libre.
        // ---------------------------------------------------------
        const seccionesPorAsignatura = {}; // codigo -> [{ doc, horas: [indices] }]
        let numeroSeccion = 0;

        const crearSeccion = async (codigo, horasIdx) => {
            const asig = asignaturas[codigo];
            const inicio = HORAS[horasIdx[0]];
            const fin = horaMas(HORAS[horasIdx[horasIdx.length - 1]], 1);
            const doc = await Seccion.create({
                asignaturaId: asig._id,
                periodoId: periodo._id,
                codigoSeccion: inicio.replace(':', ''),
                docente: nuevoDocente(codigo),
                horario: DIAS.map((dia) => ({ dia, horaInicio: inicio, horaFin: fin })),
                aula: nuevaAula(codigo),
                cupoMaximo: 25 + ((numeroSeccion++ * 7) % 16),
                cuposOcupados: 0
            });
            const registro = { doc, horas: horasIdx };
            (seccionesPorAsignatura[codigo] = seccionesPorAsignatura[codigo] || []).push(registro);
            return registro;
        };

        // Busca la primera hora libre (o par de horas) que no use otra sección de la misma asignatura
        const horaLibre = (codigo, usadas, desde) => {
            const duracion = asignaturas[codigo].creditos >= 8 ? 2 : 1;
            const ocupadasAsig = (seccionesPorAsignatura[codigo] || []).flatMap((s) => s.horas);
            for (let k = 0; k < HORAS.length; k++) {
                const inicio = (desde + k) % HORAS.length;
                const bloques = bloquesDe(inicio, duracion);
                if (!bloques) continue;
                if (bloques.some((b) => usadas.has(b) || ocupadasAsig.includes(b))) continue;
                return bloques;
            }
            return null;
        };

        let desplazamiento = 0;
        for (let plan of PLANES) {
            for (let bloque of plan.periodos) {
                const usadas = new Set();
                const desde = (desplazamiento++ * 2) % 5; // reparte el inicio entre 07:00 y 11:00
                for (let [codigo] of bloque.asignaturas) {
                    const existente = (seccionesPorAsignatura[codigo] || []).find(
                        (s) => s.horas.every((h) => !usadas.has(h))
                    );
                    if (existente) {
                        existente.horas.forEach((h) => usadas.add(h));
                        continue;
                    }
                    const horas = horaLibre(codigo, usadas, desde);
                    if (!horas) throw new Error(`Sin horario libre para ${codigo} en ${plan.codigo} período ${bloque.periodo}`);
                    await crearSeccion(codigo, horas);
                    horas.forEach((h) => usadas.add(h));
                }

                // Segunda sección en la tarde para cada asignatura de todos los períodos,
                // también sin choques entre sí dentro del período
                const usadasTarde = new Set();
                for (let [codigo] of bloque.asignaturas) {
                    if ((seccionesPorAsignatura[codigo] || []).length >= 2) continue;
                    const horas = horaLibre(codigo, usadasTarde, 6);
                    if (!horas) continue;
                    await crearSeccion(codigo, horas);
                    horas.forEach((h) => usadasTarde.add(h));
                }
            }
        }

        const seccionDe = (codigo, indice = 0) => seccionesPorAsignatura[codigo][indice].doc;

        // Sección pequeña para demostrar "sección llena": ISC-321 queda con cupo 1
        const secIsc321 = seccionDe('ISC-321');
        secIsc321.cupoMaximo = 1;
        await secIsc321.save();
        // ...y una sección de ISC-321 con cupo que no choque con las primeras secciones del período 7
        const usadasIsc7 = new Set(['ISC-351', 'ISC-331', 'ISC-333'].map((c) => seccionesPorAsignatura[c][0].horas).flat());
        const otraIsc321 = seccionesPorAsignatura['ISC-321'].slice(1).find((s) => s.horas.every((h) => !usadasIsc7.has(h)));
        if (!otraIsc321) {
            await crearSeccion('ISC-321', horaLibre('ISC-321', usadasIsc7, 6));
        }

        // ---------------------------------------------------------
        // Usuarios (datos ficticios)
        // ---------------------------------------------------------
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

        // Asignaturas aprobadas = todos los períodos del plan hasta "hasta"
        const aprobadasHasta = (codigoCarrera, hasta) => {
            const plan = PLANES.find((p) => p.codigo === codigoCarrera);
            const ids = [];
            for (let bloque of plan.periodos) {
                if (bloque.periodo > hasta) continue;
                for (let [codigo] of bloque.asignaturas) ids.push(asignaturas[codigo]._id);
            }
            return ids;
        };

        const planPorCodigo = Object.fromEntries(PLANES.map((p) => [p.codigo, p]));
        // Plan de una carrera como lista plana: [{ codigo, creditos, requisitos, periodo }]
        const filasPlan = (codigoCarrera) => planPorCodigo[codigoCarrera].periodos.flatMap((bloque) =>
            bloque.asignaturas.map(([codigo, , creditos, requisitos]) => ({ codigo, creditos, requisitos, periodo: bloque.periodo }))
        );
        const creditosPorSeccion = new Map(); // id de sección -> UV de su asignatura
        for (let [codigo, lista] of Object.entries(seccionesPorAsignatura)) {
            for (let s of lista) creditosPorSeccion.set(String(s.doc._id), asignaturas[codigo].creditos);
        }

        // ---------------------------------------------------------
        // Estudiantes de demostración con nombre fijo (los menciona el README)
        // ---------------------------------------------------------
        const ESTUDIANTES = [
            ['María José', 'Ramírez Flores', 'mjramirez', '20231000123', 'ISC', 6, '9999-0000'],
            ['Kevin Alexander', 'Mejía Cruz', 'kmejia', '20221002456', 'ISC', 6, '9888-1122'],
            ['Sofía Alejandra', 'Turcios Lara', 'sturcios', '20251000101', 'ISC', 0, ''],
            ['Daniela Sofía', 'Paz Mendoza', 'dpaz', '20241000202', 'IA', 3, ''],
            ['Luis Fernando', 'Castro Reyes', 'lcastro', '20251000203', 'IA', 0, ''],
            ['Andrea Lucía', 'Herrera Zelaya', 'aherrera', '20231000304', 'DER', 4, ''],
            ['José Manuel', 'Ávila Ponce', 'javila', '20251000305', 'DER', 0, ''],
            ['Carlos Eduardo', 'Rivera Matute', 'crivera', '20221000406', 'AE', 5, ''],
            ['Gabriela Fernanda', 'Funes Rosales', 'gfunes', '20251000407', 'AE', 0, ''],
            ['Fernanda Isabel', 'Lagos Pineda', 'flagos', '20231000508', 'QI', 3, ''],
            ['Ricardo Antonio', 'Bonilla Soto', 'rbonilla', '20251000509', 'QI', 0, '']
        ];

        const estudiantes = {};
        const resumenAvance = []; // { carrera, hasta } de todos los estudiantes
        for (let [nombre, apellido, usuario, cuenta, carrera, hasta, telefono] of ESTUDIANTES) {
            estudiantes[usuario] = await Usuario.create({
                nombre,
                apellido,
                correo: `${usuario}@unah.hn`,
                numeroCuenta: cuenta,
                passwordHash: hashEst,
                carreraId: carrerasPorCodigo[carrera]._id,
                rol: 'estudiante',
                telefono,
                activo: true,
                asignaturasAprobadas: aprobadasHasta(carrera, hasta)
            });
            resumenAvance.push({ carrera, hasta });
        }

        // ---------------------------------------------------------
        // Estudiantes generados: 20 por carrera, en tres etapas
        //   inicio: primer ingreso o 1–2 períodos aprobados
        //   mitad:  alrededor de la mitad del plan
        //   final:  les falta 1 o 2 períodos para terminar
        // A algunos se les aprueban asignaturas sueltas del período siguiente y a otros
        // les queda pendiente una asignatura atrasada, para que no todos vayan "parejos".
        // ---------------------------------------------------------
        const ETAPAS = [['inicio', 7], ['mitad', 7], ['final', 6]];
        const ANIO_INGRESO = { inicio: [2025, 2026], mitad: [2022, 2023], final: [2019, 2020, 2021] };

        const aprobadasGeneradas = (codigoCarrera, etapa) => {
            const total = planPorCodigo[codigoCarrera].periodos.length;
            let hasta;
            if (etapa === 'inicio') hasta = elegir([0, 0, 1, 2]);
            else if (etapa === 'mitad') hasta = Math.round(total / 2) + entero(-1, 1);
            else hasta = total - entero(1, 2);

            const filas = filasPlan(codigoCarrera);
            const aprobadas = new Set(filas.filter((f) => f.periodo <= hasta).map((f) => f.codigo));

            // Adelantadas: 1 o 2 asignaturas del período siguiente cuyos requisitos ya cumple
            if (hasta > 0 && azar() < 0.5) {
                const siguientes = filas.filter((f) => f.periodo === hasta + 1 && f.requisitos.every((r) => aprobadas.has(r)));
                // (siempre quedan al menos 2 asignaturas pendientes: nadie termina la carrera en el seed)
                for (let i = entero(1, 2); i > 0 && siguientes.length > 0 && filas.length - aprobadas.size > 2; i--) {
                    aprobadas.add(siguientes.splice(Math.floor(azar() * siguientes.length), 1)[0].codigo);
                }
            }
            // Atrasada: una asignatura ya cursada queda pendiente, siempre que ninguna aprobada la pida
            if (hasta >= 2 && azar() < 0.35) {
                const candidatas = filas.filter((f) => aprobadas.has(f.codigo) && f.periodo <= hasta &&
                    !filas.some((o) => aprobadas.has(o.codigo) && o.requisitos.includes(f.codigo)));
                if (candidatas.length > 0) aprobadas.delete(elegir(candidatas).codigo);
            }
            return { hasta, aprobadas };
        };

        const generados = []; // { usuario, carrera, aprobadas }
        let correlativo = 0;
        for (let [indiceCarrera, plan] of PLANES.entries()) {
            for (let [etapa, cantidad] of ETAPAS) {
                for (let n = 0; n < cantidad; n++) {
                    correlativo++;
                    const nombre = elegir(NOMBRES_EST);
                    const apellido1 = elegir(APELLIDOS_EST);
                    let apellido2 = elegir(APELLIDOS_EST);
                    if (apellido2 === apellido1) apellido2 = APELLIDOS_EST[(APELLIDOS_EST.indexOf(apellido1) + 7) % APELLIDOS_EST.length];
                    const numero = String(correlativo).padStart(3, '0');
                    const usuario = `${sinTildes(nombre)}.${sinTildes(apellido1)}${numero}`;
                    const { hasta, aprobadas } = aprobadasGeneradas(plan.codigo, etapa);

                    estudiantes[usuario] = await Usuario.create({
                        nombre,
                        apellido: `${apellido1} ${apellido2}`,
                        correo: `${usuario}@unah.hn`,
                        numeroCuenta: `${elegir(ANIO_INGRESO[etapa])}1${indiceCarrera + 1}${String(correlativo).padStart(5, '0')}`,
                        passwordHash: hashEst,
                        carreraId: carrerasPorCodigo[plan.codigo]._id,
                        rol: 'estudiante',
                        telefono: azar() < 0.6 ? `${elegir(['3', '8', '9'])}${entero(100, 999)}-${entero(1000, 9999)}` : '',
                        activo: true,
                        asignaturasAprobadas: [...aprobadas].map((c) => asignaturas[c]._id)
                    });
                    generados.push({ usuario, carrera: plan.codigo, aprobadas });
                    resumenAvance.push({ carrera: plan.codigo, hasta });
                }
            }
        }

        // ---------------------------------------------------------
        // Matrículas del período (los cupos ocupados salen de aquí)
        // ---------------------------------------------------------
        const ocupados = new Map(); // id de sección -> cupos ocupados
        const ocupadosDe = (doc) => ocupados.get(String(doc._id)) || 0;
        let consecutivo = 4821;

        const registrarMatricula = async (est, secciones, seleccionadas = [], estado = 'confirmada') => {
            const confirmada = estado === 'confirmada';
            const dia = entero(25, 35); // entre el 25 de noviembre y el 5 de diciembre
            const fecha = new Date(Date.UTC(2026, 10, dia, entero(13, 23), entero(0, 59)));
            const matricula = await Matricula.create({
                codigoMatricula: confirmada ? `MAT-2026-${String(consecutivo++).padStart(6, '0')}` : undefined,
                estudianteId: est._id,
                periodoId: periodo._id,
                secciones: confirmada ? secciones.map((s) => s._id) : [],
                seccionesSeleccionadas: seleccionadas.map((s) => s._id),
                seccionesRetiradas: [],
                totalCreditos: confirmada ? secciones.reduce((suma, s) => suma + creditosPorSeccion.get(String(s._id)), 0) : 0,
                estado,
                fechaConfirmacion: confirmada ? fecha : null
            });
            if (!confirmada) return;
            for (let sec of secciones) {
                ocupados.set(String(sec._id), ocupadosDe(sec) + 1);
                await HistorialMovimiento.create({
                    matriculaId: matricula._id,
                    estudianteId: est._id,
                    seccionId: sec._id,
                    accion: 'matricular',
                    motivo: 'Confirmación de matrícula',
                    realizadoPor: est._id
                });
            }
        };

        // Demostración fija: primera sección de cada asignatura
        const matricular = (usuario, codigos, seleccion = []) =>
            registrarMatricula(estudiantes[usuario], codigos.map((c) => seccionDe(c)), seleccion.map((c) => seccionDe(c)));

        await matricular('mjramirez', ['ISC-321', 'ISC-351', 'ISC-331'], ['ISC-333']);
        await matricular('dpaz', ['DIA-044', 'CE-020', 'CPE-0505']);
        await matricular('aherrera', ['CDE-2505', 'CDE-2605', 'CDE-2705']);
        await matricular('crivera', ['DAE-600', 'DAE-605', 'DAE-610']);
        await matricular('flagos', ['QI-221', 'QI-231', 'MM-412']);

        // Arma un horario sin choques con lo que el estudiante puede llevar:
        // asignaturas de su plan no aprobadas, con requisitos cumplidos, de los períodos más bajos primero
        const armarHorario = (codigoCarrera, aprobadas, maxUV) => {
            const pendientes = filasPlan(codigoCarrera)
                .filter((f) => !aprobadas.has(f.codigo) && f.requisitos.every((r) => aprobadas.has(r)));
            const usadas = new Set();
            const elegidas = [];
            let uv = 0;
            for (let f of pendientes) {
                if (uv + f.creditos > maxUV) continue;
                const opciones = seccionesPorAsignatura[f.codigo];
                const inicio = entero(0, opciones.length - 1); // reparte a los estudiantes entre secciones
                const ordenadas = [...opciones.slice(inicio), ...opciones.slice(0, inicio)];
                const libre = ordenadas.find((s) => s.horas.every((h) => !usadas.has(h)) && ocupadosDe(s.doc) < s.doc.cupoMaximo);
                if (!libre) continue;
                libre.horas.forEach((h) => usadas.add(h));
                elegidas.push(libre.doc);
                uv += f.creditos;
            }
            return elegidas;
        };

        // 65 % con matrícula confirmada, 15 % solo con selección provisional, 20 % sin matrícula todavía
        for (let { usuario, carrera, aprobadas } of generados) {
            const r = azar();
            if (r >= 0.8) continue;
            const secciones = armarHorario(carrera, aprobadas, entero(12, periodo.maxCreditos));
            if (secciones.length === 0) continue;
            if (r < 0.65) {
                await registrarMatricula(estudiantes[usuario], secciones);
            } else {
                await registrarMatricula(estudiantes[usuario], [], secciones, 'provisional');
            }
        }

        await Seccion.bulkWrite([...ocupados].map(([id, cantidad]) => ({
            updateOne: { filter: { _id: id }, update: { $set: { cuposOcupados: cantidad } } }
        })));

        // Resumen por carrera y etapa (inicio: hasta 2 períodos; final: le faltan 2 o menos)
        const totalEstudiantes = resumenAvance.length;
        for (let plan of PLANES) {
            const total = plan.periodos.length;
            const lista = resumenAvance.filter((e) => e.carrera === plan.codigo);
            const inicio = lista.filter((e) => e.hasta <= 2).length;
            const final = lista.filter((e) => e.hasta >= total - 2).length;
            console.log(`  ${plan.codigo}: ${lista.length} estudiantes (inicio ${inicio} · mitad ${lista.length - inicio - final} · final ${final})`);
        }

        const totalSecciones = await Seccion.countDocuments();
        const totalMatriculas = await Matricula.countDocuments({ estado: 'confirmada' });
        console.log(`Carreras: ${PLANES.length} · Asignaturas: ${Object.keys(asignaturas).length} · Secciones: ${totalSecciones} · Estudiantes: ${totalEstudiantes} · Matrículas confirmadas: ${totalMatriculas}`);
        console.log('Datos semilla cargados correctamente en matricula_unah');
        await mongoose.disconnect();
    } catch (error) {
        console.error('Error en seed:', error);
        process.exit(1);
    }
}

poblarBaseDatos();
