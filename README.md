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
Datos semilla cargados correctamente en matricula_unah
```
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

Al ejecutar `node seed.js` quedan creadas las siguientes cuentas listas para probar todos los roles y escenarios:

| Rol | Pestaña de ingreso | Usuario (Correo o N.º de cuenta) | Contraseña | Descripción del estado inicial |
|---|---|---|---|---|
| **Administrador** | `Administrador` | `admin@unah.hn` | `Admin2026` | Gestión de asignaturas, secciones, período, estudiantes y reportes. |
| **Estudiante 1** | `Estudiante` | `mjramirez@unah.hn` o `20231000123` | `Estudiante2026` | María José Ramírez — Tiene **3 asignaturas confirmadas (11 UV)** y **1 en selección provisional (`IS-411`)**. |
| **Estudiante 2** | `Estudiante` | `kmejia@unah.hn` o `20221002456` | `Estudiante2026` | Kevin Alexander Mejía — **Sin matrícula registrada**, ideal para probar selección y confirmación desde cero. |

> **Nota para registro de nuevas cuentas:** desde `registro.html` puedes crear nuevos estudiantes usando correo `@unah.hn`, número de cuenta de 11 dígitos y contraseña de mínimo 8 caracteres con al menos una mayúscula y un número.

---

## 4. Guía rápida de uso

### Flujo de Estudiante
1. **Iniciar sesión:** selecciona **Estudiante** en `index.html` e ingresa tu correo institucional o número de cuenta.
2. **Oferta académica:** filtra por código/nombre, departamento, jornada o disponibilidad de cupos y pulsa **Agregar** para enviar una sección a tu selección provisional.
3. **Mi selección:** revisa tus UV proyectadas (máximo 18 UV por defecto), vista previa de horario y validación de reglas (créditos, choques de horario, cupos y prerrequisitos).
4. **Confirmar matrícula:** acepta la confirmación para reservar cupo y generar tu código único `MAT-2026-...`.
5. **Comprobante (Forma 03):** consulta e imprime o guarda en PDF tu comprobante actualizado.
6. **Mi matrícula / Retiro:** retira una asignatura dentro de la fecha límite indicando el motivo; el cupo se libera y el comprobante e historial se actualizan automáticamente.

### Flujo de Administrador
1. **Iniciar sesión:** selecciona **Administrador** en `index.html` e ingresa con `admin@unah.hn` / `Admin2026`.
2. **Asignaturas y Secciones:** crea, edita y activa/desactiva registros sin borrado físico.
3. **Período:** ajusta las fechas del período, máximo de UV por estudiante y abre o cierra la matrícula.
4. **Estudiantes y Reportes:** consulta el detalle de matrícula por estudiante, asignaturas con mayor demanda, matriculados por carrera y secciones llenas.

---

## 5. Estructura del proyecto

```text
Proyecto_SistemasExpertos_IIIPAC2026/
├── backEnd/
│   ├── config/          # Conexión a MongoDB (database.js)
│   ├── controllers/     # Controladores HTTP REST
│   ├── middleware/      # Validación de API Key, sesión y rol admin
│   ├── models/          # Esquemas Mongoose (Usuarios, Carrera, Asignaturas, Periodos, Secciones, Matriculas, Hist-matr_retiros)
│   ├── routes/          # Definición de endpoints de la API
│   ├── services/        # Lógica de negocio y reglas académicas
│   ├── index.js         # Punto de entrada del servidor Express
│   └── seed.js          # Carga inicial de datos de prueba
└── frontEnd/
    ├── admin/           # Vistas del rol Administrador
    ├── estudiante/      # Vistas del rol Estudiante
    ├── css/             # Hoja de estilos institucional (estilos.css)
    ├── assets/          # Recursos gráficos (logo.svg)
    ├── app.js           # Consumo asíncrono de API y lógica de interfaz
    ├── index.html       # Inicio de sesión
    └── registro.html    # Registro de estudiantes
```
