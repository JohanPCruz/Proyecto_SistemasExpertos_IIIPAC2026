# Sistema Integral de Matrícula Universitaria (UNAH)

Aplicación web *full stack* para gestionar el proceso de matrícula académica universitaria, desarrollada con **HTML5, CSS3, Bootstrap 5, JavaScript, Node.js, Express y MongoDB**.

---

## 1. Requisitos previos

Asegúrate de tener instalado en tu equipo:

- **Node.js** (v18 o superior)
- **MongoDB Community Server** ejecutándose de forma local en el puerto `27017` (`mongodb://127.0.0.1:27017`)
- **Visual Studio Code** con la extensión **Live Server** (para abrir el frontend en el puerto `5500`)

---

## 2. Instrucciones paso a paso para ejecutar el proyecto

### Paso 1: Clonar o actualizar el repositorio
```bash
git clone https://github.com/JohanPCruz/Proyecto_SistemasExpertos_IIIPAC2026.git
cd Proyecto_SistemasExpertos_IIIPAC2026
```
*(Si ya tenías el repositorio clonado, ejecuta `git pull origin main`).*

### Paso 2: Configurar e instalar dependencias del Backend
Entra a la carpeta `backEnd` e instala los paquetes (si aún no están instalados):
```bash
cd backEnd
npm install
```

Verifica que exista el archivo `backEnd/.env` con la siguiente configuración:
```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/matricula_unah
API_KEY=Aurinegro_97
JWT_SECRET=clave_matricula_2026
```

### Paso 3: Poblar la base de datos con datos de prueba (Seed)
Con MongoDB corriendo en local, ejecuta una vez el script de datos iniciales dentro de `backEnd`:
```bash
node seed.js
```
Verás el mensaje:
```text
Conectado a MongoDB para cargar datos de prueba...
  ISC: 23 estudiantes (inicio 8 · mitad 9 · final 6)
  IA: 22 estudiantes (inicio 8 · mitad 8 · final 6)
  DER: 22 estudiantes (inicio 8 · mitad 8 · final 6)
  AE: 22 estudiantes (inicio 8 · mitad 8 · final 6)
  QI: 22 estudiantes (inicio 8 · mitad 8 · final 6)
Carreras: 5 · Asignaturas: 223 · Secciones: 446 · Estudiantes: 111 · Matrículas confirmadas: 77
Datos semilla cargados correctamente en matricula_unah
```
El seed carga los planes de estudio de cinco carreras, tomados de los PDF de cada una:
Ingeniería en Sistemas Computacionales (ISC), Informática Administrativa (IA), Derecho (DER),
Administración de Empresas (AE) y Química Industrial (QI). Los planes están en
`backEnd/data/planes-estudio.js`; ahí también se anotan los ajustes hechos a los datos del PDF.
*(Puedes volver a ejecutar `node seed.js` en cualquier momento si deseas restaurar los datos de demostración).*

### Paso 4: Iniciar el servidor Backend
En la misma carpeta `backEnd`, inicia el servidor:
```bash
node index.js
```
*(O con recarga automática: `npm run dev`).*

Deberías ver en consola:
```text
Servidor corriendo en http://localhost:3000
MongoDB conectado correctamente
```

### Paso 5: Abrir el Frontend
1. En VS Code, ve a la carpeta `frontEnd/` y haz clic derecho sobre `index.html`.
2. Selecciona **"Open with Live Server"**.
3. Se abrirá en el navegador en `http://127.0.0.1:5500/frontEnd/index.html` (o `http://localhost:5500/index.html` según la carpeta abierta).

---

## 3. Usuarios y contraseñas de prueba

Al ejecutar `node seed.js` quedan creados 111 estudiantes (22 o 23 por carrera) y el administrador. Todos los estudiantes usan la contraseña `Estudiante2026`.

La lista completa, con la etapa, el avance y el estado de matrícula de cada uno, está en [Usuarios_Prueba.md](Usuarios_Prueba.md). Estas son las cuentas fijas de demostración:

| Rol | Pestaña de ingreso | Usuario (Correo o N.º de cuenta) | Contraseña | Descripción del estado inicial |
|---|---|---|---|---|
| **Administrador** | `Administrador` | `admin@unah.hn` | `Admin2026` | Gestión de carreras, asignaturas, secciones, período, estudiantes y reportes. |
| **Estudiante ISC** | `Estudiante` | `mjramirez@unah.hn` o `20231000123` | `Estudiante2026` | María José Ramírez — Período 7 de Sistemas. **3 asignaturas confirmadas** (ISC-321, ISC-351, ISC-331) y **ISC-333 en selección**. Ocupa la única plaza de ISC-321 sección 0900. |
| **Estudiante ISC** | `Estudiante` | `kmejia@unah.hn` o `20221002456` | `Estudiante2026` | Kevin Alexander Mejía — Mismo avance que María, **sin matrícula**. Sirve para probar la sección llena (ISC-321 0900). |
| **Estudiante ISC** | `Estudiante` | `sturcios@unah.hn` o `20251000101` | `Estudiante2026` | Primer ingreso de Sistemas, sin asignaturas aprobadas. |
| **Estudiante IA** | `Estudiante` | `dpaz@unah.hn` o `20241000202` | `Estudiante2026` | Informática Administrativa, períodos 1–3 aprobados. Matrícula confirmada: DIA-044, CE-020, CPE-0505. |
| **Estudiante IA** | `Estudiante` | `lcastro@unah.hn` o `20251000203` | `Estudiante2026` | Primer ingreso de Informática Administrativa. |
| **Estudiante DER** | `Estudiante` | `aherrera@unah.hn` o `20231000304` | `Estudiante2026` | Derecho, períodos 1–4 aprobados. Matrícula confirmada: CDE-2505, CDE-2605, CDE-2705. |
| **Estudiante DER** | `Estudiante` | `javila@unah.hn` o `20251000305` | `Estudiante2026` | Primer ingreso de Derecho. |
| **Estudiante AE** | `Estudiante` | `crivera@unah.hn` o `20221000406` | `Estudiante2026` | Administración de Empresas, períodos 1–5 aprobados. Matrícula confirmada: DAE-600, DAE-605, DAE-610. |
| **Estudiante AE** | `Estudiante` | `gfunes@unah.hn` o `20251000407` | `Estudiante2026` | Primer ingreso de Administración de Empresas. |
| **Estudiante QI** | `Estudiante` | `flagos@unah.hn` o `20231000508` | `Estudiante2026` | Química Industrial, períodos 1–3 aprobados. Matrícula confirmada: QI-221, QI-231, MM-412. |
| **Estudiante QI** | `Estudiante` | `rbonilla@unah.hn` o `20251000509` | `Estudiante2026` | Primer ingreso de Química Industrial. |

Los otros 100 estudiantes se generan con nombres ficticios, 20 por carrera: 7 iniciando (primer ingreso o 1–2 períodos aprobados), 7 a mitad del plan y 6 a los que les faltan 1 o 2 períodos. Algunos tienen asignaturas adelantadas o una atrasada. Cerca del 70 % tiene matrícula confirmada, otros solo selección provisional y el resto aún no matricula. El correo sigue el formato `nombre.apellidoNNN@unah.hn` (por ejemplo `allison.ramos057@unah.hn`, Derecho, último período).

Cada estudiante solo ve en la oferta las asignaturas del plan de su carrera. Si intenta matricular una asignatura de otra carrera, la API responde 409.

> **Nota para registro de nuevas cuentas:** desde `registro.html` puedes crear nuevos estudiantes usando correo `@unah.hn`, número de cuenta de 11 dígitos y contraseña de mínimo 8 caracteres con al menos una mayúscula y un número.

---

## 4. Guía rápida de uso

### Flujo de Estudiante
1. **Iniciar sesión:** selecciona **Estudiante** en `index.html` e ingresa tu correo institucional o número de cuenta.
2. **Oferta académica:** ves solo las asignaturas de tu carrera, ordenadas por período del plan; filtra por código/nombre, período del plan, jornada o disponibilidad de cupos y pulsa **Agregar** para enviar una sección a tu selección provisional.
3. **Mi selección:** revisa tus UV proyectadas (máximo 18 UV por defecto), vista previa de horario y validación de reglas (créditos, choques de horario, cupos y prerrequisitos).
4. **Confirmar matrícula:** acepta la confirmación para reservar cupo y generar tu código único `MAT-2026-...`.
5. **Comprobante (Forma 03):** consulta e imprime o guarda en PDF tu comprobante actualizado.
6. **Mi matrícula / Retiro:** retira una asignatura dentro de la fecha límite indicando el motivo; el cupo se libera y el comprobante e historial se actualizan automáticamente.

### Cómo agregar una carrera nueva
1. En **Carreras**, pulsa **Nueva carrera** y escribe el código (2 a 5 letras, por ejemplo `ENF`) y el nombre.
2. En **Asignaturas**, crea las asignaturas propias de la carrera. En «Carreras y plan de estudios» elige la carrera, el período y los requisitos por código (`ENF-101, MM-110`). Los requisitos deben ser asignaturas del mismo plan.
3. Para una asignatura que ya existe en otra carrera (por ejemplo `SC-101` o `EG-011`), edítala y usa **Agregar carrera**. No hace falta duplicarla.
4. En **Secciones**, abre secciones para esas asignaturas en el período activo.
5. Desde ese momento la carrera aparece en `registro.html` y sus estudiantes pueden matricular.

Para cargar un plan completo de una vez, agrega la carrera al arreglo de `backEnd/data/planes-estudio.js` con el mismo formato que las demás y vuelve a ejecutar `node seed.js`. Ojo: el seed borra y recrea toda la base.

### Flujo de Administrador
1. **Iniciar sesión:** selecciona **Administrador** en `index.html` e ingresa con `admin@unah.hn` / `Admin2026`.
2. **Carreras:** crea carreras nuevas, edítalas y actívalas o desactívalas. Una carrera inactiva deja de aparecer en el registro, pero conserva sus estudiantes.
3. **Asignaturas y Secciones:** crea, edita y activa/desactiva registros sin borrado físico. Cada asignatura indica en qué carreras está, en qué período del plan y con qué requisitos (pueden variar por carrera). Las tres pantallas se pueden filtrar por carrera.
4. **Período:** ajusta las fechas del período, máximo de UV por estudiante y abre o cierra la matrícula.
5. **Estudiantes y Reportes:** consulta el detalle de matrícula por estudiante, asignaturas con mayor demanda, matriculados por carrera y secciones llenas.

---

## 5. Estructura del proyecto

```text
Proyecto_SistemasExpertos_IIIPAC2026/
├── backEnd/
│   ├── config/          # Conexión a MongoDB (database.js)
│   ├── controllers/     # Controladores HTTP REST
│   ├── data/            # Planes de estudio de las carreras (planes-estudio.js)
│   ├── middleware/      # Validación de API Key, sesión y rol admin
│   ├── models/          # Esquemas Mongoose (Usuarios, Carrera, Asignaturas, Periodos, Secciones, Matriculas, Hist-matr_retiros)
│   ├── routes/          # Definición de endpoints de la API
│   ├── services/        # Lógica de negocio y reglas académicas
│   ├── index.js         # Punto de entrada del servidor Express
│   └── seed.js          # Carga inicial de datos de prueba
└── frontEnd/
    ├── admin/           # Vistas del rol Administrador (incluye carreras.html)
    ├── estudiante/      # Vistas del rol Estudiante
    ├── css/             # Hoja de estilos institucional (estilos.css)
    ├── assets/          # Recursos gráficos (logo.svg)
    ├── app.js           # Consumo asíncrono de API y lógica de interfaz
    ├── index.html       # Inicio de sesión
    └── registro.html    # Registro de estudiantes
```
