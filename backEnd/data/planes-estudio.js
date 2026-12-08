// Planes de estudio de las 5 carreras, transcritos de los PDF de la VOAE
// (Ingeniería en Sistemas Computacionales 2026, Informática Administrativa 2026,
// Derecho 2026, Administración de Empresas y Química Industrial UNAH-VS 2024).
//
// Cada asignatura: [código, nombre, UV, requisitos]
// "periodo" es el número de período dentro del plan (1, 2, 3...). En los planes
// que se organizan por años, el período 4 es el primer período del segundo año.
//
// No se incluyen las optativas y electivas que no tienen código propio en el PDF
// (Optativa de Humanidades, Arte y Deporte, Lenguas, etc.) ni la Práctica
// Profesional Supervisada. Los ajustes a datos incompletos del PDF están
// anotados junto a la asignatura.

const carreras = [
    {
        codigo: 'ISC',
        nombre: 'Ingeniería en Sistemas Computacionales',
        descripcion: 'Facultad de Ingeniería',
        periodos: [
            { periodo: 1, asignaturas: [
                ['ISC-101', 'Introducción a la Ingeniería en Sistemas Computacionales', 4, []],
                ['EG-011', 'Español General', 4, []],
                ['MM-110', 'Matemática I', 5, []],
                ['SC-101', 'Sociología', 4, []],
                ['IN-101', 'Inglés I', 4, []]
            ] },
            { periodo: 2, asignaturas: [
                ['ISC-102', 'Programación Estructurada', 4, ['ISC-101']],
                ['FF-101', 'Filosofía', 4, []],
                ['MM-111', 'Geometría y Trigonometría', 5, []],
                ['IN-102', 'Inglés II', 4, ['IN-101']]
            ] },
            { periodo: 3, asignaturas: [
                ['ISC-103', 'Programación Orientada a Objetos', 5, ['ISC-102']],
                ['MM-201', 'Cálculo I', 5, ['MM-110', 'MM-111']],
                ['MM-211', 'Vectores y Matrices', 3, ['MM-110', 'MM-111']],
                ['IN-103', 'Inglés III', 4, ['IN-102']]
            ] },
            { periodo: 4, asignaturas: [
                ['MM-420', 'Matemática Discreta', 4, ['MM-110']],
                ['MM-202', 'Cálculo II', 5, ['MM-201', 'MM-211']],
                // El PDF indica MM-212, que no aparece en el plan; se deja solo MM-211
                ['FS-100', 'Física I', 5, ['MM-211']],
                ['HH-101', 'Historia de Honduras', 4, []]
            ] },
            { periodo: 5, asignaturas: [
                ['ISC-204', 'Paradigmas de Programación', 4, ['ISC-103']],
                ['MM-401', 'Estadística I', 3, ['MM-202']],
                ['FS-200', 'Física II', 5, ['FS-100', 'MM-202']]
            ] },
            { periodo: 6, asignaturas: [
                ['ISC-211', 'Estructuras de Datos', 4, ['MM-420', 'MM-211', 'ISC-103']],
                ['AGE-102', 'Administración', 4, ['MM-401']],
                ['IE-326', 'Instalaciones Eléctricas para Centros de Datos', 4, ['FS-200']]
            ] },
            { periodo: 7, asignaturas: [
                ['ISC-321', 'Fundamentos de Base de Datos', 5, ['MM-420']],
                ['ISC-351', 'Contabilidad Financiera', 4, ['AGE-102']],
                ['ISC-331', 'Redes de Datos I', 4, ['IE-326']],
                ['ISC-333', 'Sistemas Operativos I', 4, ['ISC-211']]
            ] },
            { periodo: 8, asignaturas: [
                ['ISC-312', 'Teoría de la Computación', 4, ['ISC-211', 'ISC-204']],
                ['ISC-341', 'Sistemas de Información', 4, ['ISC-351']],
                ['ISC-332', 'Redes de Datos II', 4, ['ISC-331']],
                ['ISC-334', 'Sistemas Operativos II', 4, ['ISC-333']]
            ] },
            { periodo: 9, asignaturas: [
                ['ISC-305', 'Programación Web', 4, ['ISC-321']],
                ['ISC-313', 'Compiladores', 4, ['ISC-312']],
                ['ISC-306', 'Análisis de Requerimientos', 4, ['ISC-341', 'ISC-321']],
                ['ISC-336', 'Diseño Digital', 4, ['ISC-334']]
            ] },
            { periodo: 10, asignaturas: [
                ['ISC-407', 'Programación Móvil', 5, ['ISC-305']],
                ['ISC-414', 'Inteligencia Artificial', 4, ['ISC-313', 'MM-401']],
                ['ISC-435', 'Administración de Servidores', 4, ['ISC-334', 'ISC-332']],
                ['ISC-437', 'Arquitectura de Computadoras', 4, ['ISC-336']]
            ] },
            { periodo: 11, asignaturas: [
                ['ISC-408', 'Ingeniería del Software', 4, ['ISC-306', 'ISC-407']],
                ['ISC-422', 'Administración de Base de Datos', 4, ['ISC-321']],
                ['ISC-442', 'Seguridad Informática', 4, ['ISC-435']],
                ['ISC-443', 'Industria de TI', 4, ['ISC-306']]
            ] },
            { periodo: 12, asignaturas: [
                ['ISC-409', 'Calidad de Software', 4, ['ISC-408']],
                ['ISC-423', 'Ciencia de Datos', 4, ['ISC-422']],
                ['ISC-415', 'Tecnologías Emergentes', 4, ['ISC-305', 'ISC-437', 'ISC-332']],
                ['ISC-445', 'Proyectos de TI', 4, ['ISC-443', 'ISC-442']]
            ] },
            { periodo: 13, asignaturas: [
                ['ISC-552', 'Seminario de Investigación', 4, ['ISC-415', 'ISC-445', 'ISC-423']],
                ['ISC-544', 'Auditoría Informática', 4, ['ISC-442', 'ISC-306']],
                ['ISC-546', 'Ejecución de Proyectos de TI', 4, ['ISC-445']]
            ] }
        ]
    },
    {
        codigo: 'IA',
        nombre: 'Informática Administrativa',
        descripcion: 'Facultad de Ciencias Económicas, Administrativas y Contables',
        periodos: [
            { periodo: 1, asignaturas: [
                ['EG-011', 'Español General', 4, []],
                ['BI-130', 'Educación Ambiental', 3, []],
                ['FF-101', 'Filosofía', 4, []],
                ['DET-175', 'Métodos Cuantitativos I', 5, []]
            ] },
            { periodo: 2, asignaturas: [
                ['HH-101', 'Historia de Honduras', 4, []],
                ['DIA-012', 'Introducción a la Informática', 4, ['DET-175']],
                ['DIA-282', 'Lógica Computacional', 4, ['FF-101', 'DET-175']],
                ['DET-280', 'Métodos Cuantitativos II', 5, ['DET-175']]
            ] },
            { periodo: 3, asignaturas: [
                ['IN-101', 'Inglés I', 4, []],
                ['DIA-023', 'Arquitectura de Hardware', 4, ['DIA-012', 'DIA-282']],
                ['DIA-033', 'Metodología de la Programación', 4, ['DIA-012', 'DIA-282']],
                ['DET-385', 'Métodos Cuantitativos III', 5, ['DET-280']],
                ['CPE-0304', 'Contabilidad Financiera I', 4, ['DET-280']]
            ] },
            { periodo: 4, asignaturas: [
                ['SC-101', 'Sociología', 4, []],
                ['DIA-044', 'Programación Básica', 4, ['DIA-033', 'DIA-023']],
                ['CE-020', 'Principios de Economía', 4, ['DET-385']],
                ['CE-065', 'Estadística Económica I', 5, ['DIA-023', 'CPE-0304']],
                ['CPE-0505', 'Contabilidad Financiera II', 4, ['CPE-0304']]
            ] },
            { periodo: 5, asignaturas: [
                ['DIA-295', 'Estructura de Datos', 4, ['DIA-044']],
                ['DIA-106', 'Base de Datos I', 4, ['DIA-044']],
                ['CE-106', 'Estadística Económica II', 5, ['CE-065']],
                ['CF-110', 'Finanzas de Empresas', 4, ['CPE-0505', 'CE-065']]
            ] },
            { periodo: 6, asignaturas: [
                ['DIA-148', 'Redes de Computadoras I', 4, ['DIA-106']],
                ['DIA-065', 'Programación Intermedia', 4, ['DIA-106', 'DIA-295']],
                ['DIA-075', 'Sistemas Operativos I', 4, ['DIA-295']],
                ['DIA-137', 'Base de Datos II', 4, ['DIA-295', 'DIA-106']],
                ['CE-094', 'Métodos y Técnicas de Investigación', 4, ['CE-106', 'DIA-295']]
            ] },
            { periodo: 7, asignaturas: [
                ['DIA-179', 'Redes de Computadoras II', 4, ['DIA-148']],
                ['DIA-086', 'Programación Avanzada', 4, ['DIA-065', 'DIA-137']],
                ['DIA-096', 'Sistemas Operativos II', 4, ['DIA-075']],
                ['AGE-102', 'Administración', 4, ['CE-094']]
            ] },
            { periodo: 8, asignaturas: [
                ['DIA-127', 'Arquitectura de Software I', 4, ['DIA-086', 'DIA-096']],
                ['DIA-117', 'Programación Aplicada', 4, ['DIA-086']],
                ['DIA-168', 'Gestión del Capital Humano de TI y del Conocimiento', 4, ['DIA-179', 'AGE-102']]
            ] },
            { periodo: 9, asignaturas: [
                ['DIA-158', 'Arquitectura de Software II', 4, ['DIA-127', 'DIA-117']],
                ['DIA-309', 'Negocios Electrónicos', 4, ['DIA-127', 'DIA-117']],
                ['AGE-286', 'Creatividad e Innovación Empresarial', 4, ['AGE-102']],
                ['DIA-199', 'Políticas Públicas y Gobierno de TI', 4, ['DIA-168']]
            ] },
            { periodo: 10, asignaturas: [
                ['DIA-310', 'Arquitectura de Software III', 4, ['DIA-158']],
                ['DIA-231', 'Tendencias Tecnológicas', 4, ['DIA-309']],
                ['DIA-320', 'Seguridad Informática I', 4, ['DIA-179', 'DIA-199']],
                ['AGE-337', 'Generación de Negocios', 4, ['AGE-286', 'DIA-309']]
            ] },
            { periodo: 11, asignaturas: [
                ['DIA-189', 'Arquitectura de Software IV', 4, ['DIA-310', 'DIA-231']],
                ['DIA-261', 'Gestión de Proyectos Informáticos', 4, ['DIA-231']],
                ['DIA-331', 'Seguridad Informática II', 4, ['DIA-320']],
                ['DIA-241', 'Auditoría en Informática', 4, ['DIA-320']]
            ] },
            { periodo: 12, asignaturas: [
                ['DIA-220', 'Aseguramiento de la Calidad de Sistemas de TI', 4, ['DIA-189']],
                ['DIA-271', 'Seminario de Investigación', 4, ['DIA-189', 'DIA-261', 'DIA-331', 'DIA-241']],
                ['DIA-210', 'Gerencia Informática', 4, ['DIA-261', 'DIA-331']]
            ] }
        ]
    },
    {
        codigo: 'DER',
        nombre: 'Derecho',
        descripcion: 'Facultad de Ciencias Jurídicas',
        periodos: [
            { periodo: 1, asignaturas: [
                ['SC-101', 'Sociología', 4, []],
                ['FF-101', 'Filosofía', 4, []],
                ['EG-011', 'Español General', 4, []],
                ['HH-101', 'Historia de Honduras', 4, []],
                ['MM-100', 'Introducción a la Estadística Social', 4, []]
            ] },
            { periodo: 2, asignaturas: [
                ['CDE-0702', 'Derecho Romano', 4, ['SC-101']],
                ['CDE-0802', 'Introducción al Estudio del Derecho', 4, ['FF-101']],
                ['CDE-0902', 'Teoría General del Estado', 4, ['EG-011']],
                ['CDE-1002', 'Lógica e Interpretación Jurídica', 4, ['HH-101']],
                ['CDE-1102', 'Introducción a la Investigación Jurídica', 4, ['MM-100']]
            ] },
            { periodo: 3, asignaturas: [
                ['CDE-1303', 'Derecho de Familia', 4, ['CDE-0702']],
                ['CDE-1403', 'Derecho Penal Parte General', 4, ['CDE-0802']],
                ['CDE-1503', 'Derecho Internacional Público', 4, ['CDE-0902']],
                ['CDE-1603', 'Derecho Constitucional', 4, ['CDE-0902']],
                ['CDE-1703', 'Oratoria y Argumentación Jurídica', 4, ['CDE-1002', 'CDE-1102']]
            ] },
            { periodo: 4, asignaturas: [
                ['CDE-1904', 'Bienes', 4, ['CDE-1303']],
                ['CDE-2004', 'Derecho Individual del Trabajo', 4, ['CDE-1603']],
                ['CDE-2104', 'Derecho Diplomático y Consular', 4, ['CDE-1503']],
                ['CDE-2204', 'Derecho Administrativo I', 4, ['CDE-1603']],
                ['CDE-2304', 'Derecho Penal Parte Especial', 4, ['CDE-1403']]
            ] },
            { periodo: 5, asignaturas: [
                ['CDE-2505', 'Sucesiones', 4, ['CDE-1904']],
                ['CDE-2605', 'Derecho de Asociación y Contratación Colectiva', 4, ['CDE-2004']],
                ['CDE-2705', 'Derechos Humanos y Humanitarios', 4, ['CDE-2104']],
                ['CDE-2805', 'Derecho Administrativo II', 4, ['CDE-2204']],
                ['CDE-2905', 'Derecho de la Niñez, Adolescencia y Mujer', 4, ['CDE-2304']]
            ] },
            { periodo: 6, asignaturas: [
                ['CDE-3006', 'Obligaciones', 4, ['CDE-2505']],
                ['CDE-3106', 'Derecho a la Seguridad Social', 4, ['CDE-2605']],
                ['CDE-3206', 'Derecho Comunitario', 4, ['CDE-2705']],
                ['CDE-3306', 'Derecho Financiero y Tributario', 4, ['CDE-2805']],
                ['CDE-3406', 'Criminología', 4, ['CDE-2905']]
            ] },
            { periodo: 7, asignaturas: [
                ['CDE-3507', 'Contratos', 4, ['CDE-3006']],
                ['CDE-3607', 'Régimen del Servicio Civil', 4, ['CDE-3106']],
                ['CDE-3707', 'Teoría General del Derecho Procesal', 4, ['CDE-3006', 'CDE-1703']],
                ['CDE-3807', 'Justicia Administrativa', 4, ['CDE-3306']],
                ['CDE-3907', 'Derecho Procesal Penal', 4, ['CDE-3406']]
            ] },
            { periodo: 8, asignaturas: [
                ['CDE-4008', 'Derecho Notarial y Registral', 4, ['CDE-3507']],
                ['CDE-4108', 'Regímenes Especiales', 4, ['CDE-3607']],
                ['CDE-4208', 'Derecho Procesal Civil I', 4, ['CDE-3707']],
                ['CDE-4308', 'Filosofía del Derecho', 4, ['CDE-3507']],
                ['CDE-4408', 'Medicina Forense', 4, ['CDE-3907']]
            ] },
            { periodo: 9, asignaturas: [
                ['CDE-4509', 'Derecho Mercantil I', 4, ['CDE-3507']],
                ['CDE-4609', 'Derecho Procesal Laboral', 4, ['CDE-4108']],
                ['CDE-4709', 'Derecho Procesal Civil II', 4, ['CDE-4208']],
                ['CDE-4809', 'Ética Jurídica', 4, ['CDE-4308']],
                ['CDE-4909', 'Derecho Internacional Privado', 4, ['CDE-3206']]
            ] },
            { periodo: 10, asignaturas: [
                ['CDE-5010', 'Derecho Mercantil II', 4, ['CDE-4509']],
                ['CDE-5110', 'Métodos Alternos de Solución de Conflictos', 4, ['CDE-3507']],
                // El requisito del PDF es "según el acuerdo CU-0-049-04-2009"; no se puede validar en el sistema
                ['CDE-5210', 'Seminario de Investigación', 4, []],
                ['CDE-5310', 'Propiedad Intelectual', 4, ['CDE-4509']],
                ['CDE-5410', 'Derecho de la Navegación', 4, ['CDE-4509']],
                ['CDE-5510', 'Derecho Ambiental', 4, ['CDE-3807']]
            ] },
            // El PDF no muestra las UV de las prácticas simuladas: se asignan 4.
            // Requisito del PDF: haber aprobado los espacios generales.
            { periodo: 11, asignaturas: [
                ['CDE-5611', 'Práctica Simulada en Justicia Constitucional', 4, ['SC-101', 'FF-101', 'EG-011', 'HH-101', 'MM-100']],
                ['CDE-5711', 'Práctica Simulada en Derecho Procesal Administrativo', 4, ['SC-101', 'FF-101', 'EG-011', 'HH-101', 'MM-100']],
                ['CDE-5811', 'Práctica Simulada en Derecho Procesal Civil', 4, ['SC-101', 'FF-101', 'EG-011', 'HH-101', 'MM-100']],
                ['CDE-5911', 'Práctica Simulada en Derecho Procesal Laboral', 4, ['SC-101', 'FF-101', 'EG-011', 'HH-101', 'MM-100']],
                ['CDE-6011', 'Práctica Simulada en Derecho Procesal Penal', 4, ['SC-101', 'FF-101', 'EG-011', 'HH-101', 'MM-100']],
                ['CDE-6111', 'Práctica Simulada en Criminalística', 4, ['SC-101', 'FF-101', 'EG-011', 'HH-101', 'MM-100']]
            ] }
        ]
    },
    {
        codigo: 'AE',
        nombre: 'Administración de Empresas',
        descripcion: 'Facultad de Ciencias Económicas, Administrativas y Contables',
        periodos: [
            // En este plan DET-175 aparece con 4 UV; en Informática Administrativa con 5. Se conserva 5 (la asignatura es la misma).
            { periodo: 1, asignaturas: [
                ['FF-101', 'Filosofía', 4, []],
                ['SC-101', 'Sociología', 4, []],
                ['HH-101', 'Historia de Honduras', 4, []],
                ['EG-011', 'Español General', 4, []],
                ['DET-175', 'Métodos Cuantitativos I', 4, []]
            ] },
            { periodo: 2, asignaturas: [
                // El PDF dice "N-101 Inglés I"; se usa IN-101, el código de Inglés I en los otros planes
                ['IN-101', 'Inglés I', 4, []],
                ['BI-130', 'Educación Ambiental', 3, []],
                ['EG-025', 'Redacción General', 3, []],
                ['DET-280', 'Métodos Cuantitativos II', 5, ['DET-175']]
            ] },
            { periodo: 3, asignaturas: [
                ['DET-385', 'Métodos Cuantitativos III', 5, ['DET-280']],
                ['DAE-300', 'Administración I', 4, ['SC-101']],
                ['CE-020', 'Principios de Economía', 4, ['DET-175']],
                ['CF-014', 'Contabilidad I', 4, ['DET-280']],
                ['DAE-205', 'Computación I', 4, ['DET-175']]
            ] },
            { periodo: 4, asignaturas: [
                ['DAE-305', 'Computación II', 4, ['DAE-205']],
                ['CF-035', 'Contabilidad II', 4, ['CF-014']],
                ['DAE-400', 'Administración II', 4, ['DAE-300']],
                ['DAE-405', 'Empresa y Derecho', 4, ['DAE-300']],
                ['CE-040', 'Microeconomía', 4, ['DET-280', 'CE-020']],
                ['CE-094', 'Métodos y Técnicas de Investigación', 4, ['DET-385']]
            ] },
            { periodo: 5, asignaturas: [
                ['DAE-510', 'Fundamentos de Calidad Total', 4, ['DAE-405', 'CE-094']],
                ['DAE-505', 'Contabilidad Administrativa I', 4, ['DET-385', 'CF-035', 'DAE-405']],
                ['DAE-500', 'Comportamiento Organizacional', 4, ['DAE-400']],
                ['CF-030', 'Métodos Cuantitativos en Finanzas I', 4, ['CF-035', 'DET-385']],
                ['CE-075', 'Macroeconomía', 4, ['CE-040']]
            ] },
            { periodo: 6, asignaturas: [
                ['DAE-600', 'Administración de Recursos Humanos I', 4, ['DAE-405', 'DAE-500']],
                ['DAE-605', 'Contabilidad Administrativa II', 4, ['DAE-505']],
                ['DAE-610', 'Análisis Cuantitativo I', 4, ['DET-385']],
                ['DAE-615', 'Mercadotecnia I', 4, ['CE-075']],
                ['DAE-620', 'Empresas I', 4, ['DAE-500', 'DAE-505', 'DAE-510', 'DAE-305', 'CE-075', 'CF-030']]
            ] },
            { periodo: 7, asignaturas: [
                ['DAE-700', 'Administración de Recursos Humanos II', 4, ['DAE-600', 'DAE-610']],
                ['DAE-705', 'Administración Financiera I', 4, ['DAE-605']],
                ['DAE-710', 'Análisis Cuantitativo II', 4, ['DAE-610']],
                ['DAE-715', 'Publicidad y Ventas', 4, ['DAE-615', 'CE-094']],
                ['DAE-720', 'Mercadotecnia II', 4, ['DAE-615']],
                ['DAE-725', 'Empresas II', 4, ['DAE-620']]
            ] },
            { periodo: 8, asignaturas: [
                ['DAE-800', 'Administración Tributaria', 4, ['DAE-700', 'DAE-705']],
                ['DAE-805', 'Administración Financiera II', 4, ['DAE-705']],
                ['DAE-810', 'Administración de Operaciones', 4, ['DAE-710']],
                ['DAE-815', 'Investigación de Mercados', 4, ['DAE-710', 'DAE-715', 'DAE-720']],
                ['DAE-820', 'Administración de la Productividad', 4, ['DAE-710']],
                ['DAE-825', 'Empresas III', 4, ['DAE-725']]
            ] },
            // El PDF repite "DAE-650 Empresas I" en el noveno período; no se incluye porque Empresas I ya es DAE-620.
            // Electivas I (DAE-935 y DAE-930) se ubican en el noveno período, como indica el plan.
            { periodo: 9, asignaturas: [
                ['DAE-900', 'Desarrollo Organizacional', 4, ['DAE-800', 'DAE-805']],
                ['DAE-905', 'Mercados Financieros', 4, ['DAE-805']],
                ['DAE-910', 'Gestión de Procesos', 4, ['DAE-810']],
                ['DAE-915', 'Formulación y Evaluación de Proyectos', 4, ['DAE-805']],
                ['DAE-920', 'Empresas IV', 4, ['DAE-825']],
                ['DAE-935', 'Comercio Electrónico (Electiva I)', 4, ['DAE-715', 'DAE-305']],
                ['DAE-930', 'Finanzas Públicas (Electiva I)', 4, ['DAE-805']]
            ] },
            // Electivas II en el décimo período. El nombre de DAE-135 está cortado en el PDF ("Comportamiento del").
            { periodo: 10, asignaturas: [
                ['DAE-100', 'Evaluación Integral de la Empresa', 4, ['DAE-900', 'DAE-905']],
                ['DAE-105', 'Gerencia Estratégica', 4, ['DAE-900']],
                ['DAE-110', 'Gerencia de Proyectos', 4, ['DAE-910', 'DAE-915']],
                ['DAE-115', 'Globalización', 5, ['DAE-815']],
                ['DAE-120', 'Empresas V', 4, ['DAE-920']],
                ['DAE-130', 'Finanzas Internacionales (Electiva II)', 4, ['DAE-805']],
                ['DAE-135', 'Comportamiento del Consumidor (Electiva II)', 4, ['DAE-935']]
            ] },
            // Requisito del PDF: 100% de asignaturas aprobadas; se usan las del décimo período
            { periodo: 11, asignaturas: [
                ['DAE-005', 'Seminario de Investigación', 4, ['DAE-100', 'DAE-105', 'DAE-110', 'DAE-115', 'DAE-120']]
            ] }
        ]
    },
    {
        codigo: 'QI',
        nombre: 'Química Industrial',
        descripcion: 'Facultad de Ingeniería (UNAH-VS)',
        periodos: [
            { periodo: 1, asignaturas: [
                ['MM-110', 'Matemática I', 5, []],
                ['MM-111', 'Geometría y Trigonometría', 5, []],
                ['EG-011', 'Español General', 4, []],
                ['QI-111', 'Introducción a la Química', 3, []]
            ] },
            { periodo: 2, asignaturas: [
                ['QI-112', 'Química General I', 4, ['QI-111', 'MM-111']],
                ['MM-211', 'Vectores y Matrices', 3, ['MM-110', 'MM-111']],
                ['MM-201', 'Cálculo I', 5, ['MM-110', 'MM-111']],
                ['FF-101', 'Filosofía', 4, []]
            ] },
            { periodo: 3, asignaturas: [
                ['QI-113', 'Química General II', 4, ['QI-112']],
                ['MM-314', 'Programación', 3, ['MM-211']],
                ['MM-202', 'Cálculo II', 5, ['MM-201', 'MM-111']],
                ['SC-101', 'Sociología', 4, []]
            ] },
            { periodo: 4, asignaturas: [
                ['QI-221', 'Química Inorgánica I', 4, ['QI-113']],
                ['QI-231', 'Química Orgánica I', 4, ['QI-113']],
                ['MM-412', 'Análisis Numérico', 3, ['MM-314']],
                ['HH-101', 'Historia de Honduras', 4, []]
            ] },
            { periodo: 5, asignaturas: [
                ['QI-222', 'Química Inorgánica II', 4, ['QI-221']],
                ['QI-232', 'Química Orgánica II', 4, ['QI-231']],
                ['MM-411', 'Ecuaciones Diferenciales', 3, ['MM-202']],
                ['MM-401', 'Estadística I', 3, ['MM-202']]
            ] },
            { periodo: 6, asignaturas: [
                ['QI-233', 'Química Orgánica III', 4, ['QI-232']],
                ['QI-241', 'Química Analítica I', 4, ['QI-222']],
                ['FS-236', 'Física I', 4, ['MM-411']],
                ['QI-261', 'Físico Química I', 4, ['QI-222', 'MM-411']]
            ] },
            // El PDF corta los requisitos "MM-40" y "FS-27": son MM-401 y FS-277
            { periodo: 7, asignaturas: [
                ['QI-334', 'Análisis Orgánico', 3, ['QI-233']],
                ['QI-342', 'Química Analítica II', 4, ['QI-241', 'MM-401']],
                ['FS-277', 'Física II', 4, ['FS-236']],
                ['QI-362', 'Físico Química II', 4, ['QI-261']]
            ] },
            { periodo: 8, asignaturas: [
                ['QI-343', 'Análisis Instrumental', 4, ['QI-342', 'FS-277']],
                ['QI-351', 'Química Industrial I', 4, ['QI-362']],
                ['BI-121', 'Biología', 4, []]
            ] },
            { periodo: 9, asignaturas: [
                ['QI-371', 'Técnicas de Investigación', 3, ['QI-343']],
                ['QI-352', 'Química Industrial II', 4, ['QI-351']],
                ['QI-335', 'Bioquímica', 4, ['BI-121', 'QI-334']]
            ] },
            // "APB IX Período" (haber aprobado el noveno período) se traduce a las asignaturas con código de ese período
            { periodo: 10, asignaturas: [
                ['QI-481', 'Procesos en la Industria Química', 8, ['QI-371', 'QI-352', 'QI-335']],
                ['QI-482', 'Metalurgia Aplicada', 8, ['QI-371', 'QI-352', 'QI-335']]
            ] },
            { periodo: 11, asignaturas: [
                ['QI-483', 'Bioquímica Industrial', 8, ['QI-371', 'QI-352', 'QI-335']],
                ['QI-485', 'Conservación de Alimentos', 8, ['QI-371', 'QI-352', 'QI-335']]
            ] },
            { periodo: 12, asignaturas: [
                ['QI-484', 'Administración de la Producción', 8, ['QI-371', 'QI-352', 'QI-335']],
                ['QI-472', 'Proyectos', 4, ['QI-371', 'QI-352', 'QI-335']]
            ] },
            // Requisito del PDF: estar en el último período; se usan las asignaturas del duodécimo período
            { periodo: 13, asignaturas: [
                ['QI-071', 'Seminario de Investigación', 4, ['QI-484', 'QI-472']]
            ] }
        ]
    }
];

module.exports = { carreras };
