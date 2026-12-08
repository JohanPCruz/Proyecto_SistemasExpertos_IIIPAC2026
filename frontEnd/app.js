const API_URL = 'http://localhost:3000/api';
const API_KEY = 'Aurinegro_97';

let idGlobal = null;
let idSecundarioGlobal = null;
let estadoGlobal = null;
let isEdit = false;
const turnosBusqueda = { obtenerAsignaturasAdmin: 0, obtenerSeccionesAdmin: 0, obtenerEstudiantesAdmin: 0 };
let carrerasCache = null;

// Carreras (activas e inactivas) para filtros y formularios del administrador
async function obtenerCarrerasCache(forzar = false) {
    if (!carrerasCache || forzar) {
        const res = await peticionApi('/careers?todas=true');
        carrerasCache = res.success ? res.data : [];
    }
    return carrerasCache;
}

// Llena una sola vez un <select> de filtro con "Todas las carreras" + la lista
async function llenarFiltroCarreras(selectId) {
    const sel = document.getElementById(selectId);
    if (!sel || sel.dataset.cargado === '1') return;
    let carreras = [];
    try {
        carreras = await obtenerCarrerasCache();
    } catch (error) {
        // Sin conexión: el filtro queda en "Todas" y la tabla muestra su propio aviso de fallo
        console.error(error);
        return;
    }
    let opciones = '<option value="">Todas las carreras</option>';
    for (let c of carreras) {
        opciones += `<option value="${c._id}">${esc(c.codigo)} · ${esc(c.nombre)}</option>`;
    }
    sel.innerHTML = opciones;
    // Permite abrir la pantalla ya filtrada, p. ej. asignaturas.html?carrera=<id>
    const carreraUrl = new URLSearchParams(window.location.search).get('carrera');
    if (carreraUrl && carreras.some((c) => String(c._id) === carreraUrl)) sel.value = carreraUrl;
    sel.dataset.cargado = '1';
}

// =========================================================
// Módulo de sesión y comunicación con la API
// =========================================================

function obtenerUsuarioLocal() {
    const guardado = localStorage.getItem('usuarioMatricula');
    if (!guardado) return null;
    try {
        return JSON.parse(guardado);
    } catch (error) {
        return null;
    }
}

function guardarUsuarioLocal(usuario) {
    localStorage.setItem('usuarioMatricula', JSON.stringify(usuario));
}

function cerrarSesion() {
    localStorage.removeItem('usuarioMatricula');
}

async function peticionApi(endpoint, metodo = 'GET', body = null) {
    const usuario = obtenerUsuarioLocal();
    const headers = {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
    };

    if (usuario && usuario._id) {
        headers['x-user-id'] = usuario._id;
    }

    const opciones = {
        method: metodo,
        headers: headers
    };

    if (body !== null) {
        opciones.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${endpoint}`, opciones);
    const data = await response.json();

    const mensajesSesion = ['Sesión no iniciada', 'Usuario no válido o inactivo', 'Sesión inválida'];
    if (response.status === 401 && usuario && mensajesSesion.includes(data.message)) {
        cerrarSesion();
        const ruta = window.location.pathname.replace(/\\/g, '/');
        const enCarpeta = ruta.includes('/estudiante/') || ruta.includes('/admin/');
        window.location.href = enCarpeta ? '../index.html' : 'index.html';
    }

    return { ok: response.ok, status: response.status, ...data };
}

function mostrarAlerta(contenedorId, mensaje, tipo = 'error') {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;

    if (!mensaje) {
        contenedor.innerHTML = '';
        return;
    }

    const icono = tipo === 'ok' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill';
    contenedor.innerHTML = `
        <div class="aviso-regla ${tipo} mb-3 mt-2">
            <i class="bi ${icono}"></i>
            <div>${esc(mensaje)}</div>
        </div>
    `;
}

function esc(valor) {
    if (valor === null || valor === undefined) return '';
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function notificar(mensaje, tipo = 'error') {
    let zona = document.getElementById('zonaAvisos');
    if (!zona) {
        zona = document.createElement('div');
        zona.id = 'zonaAvisos';
        zona.className = 'toast-container position-fixed top-0 end-0 p-3';
        zona.style.zIndex = '1090';
        document.body.appendChild(zona);
    }

    const color = tipo === 'ok' ? 'text-bg-success' : 'text-bg-danger';
    const icono = tipo === 'ok' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill';
    const aviso = document.createElement('div');
    aviso.className = `toast align-items-center border-0 ${color}`;
    aviso.setAttribute('role', tipo === 'ok' ? 'status' : 'alert');
    aviso.setAttribute('aria-live', 'assertive');
    aviso.innerHTML = `
        <div class="d-flex">
            <div class="toast-body"><i class="bi ${icono} me-2"></i>${esc(mensaje)}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
        </div>
    `;
    zona.appendChild(aviso);

    if (window.bootstrap) {
        const toast = new window.bootstrap.Toast(aviso, { delay: 6000 });
        aviso.addEventListener('hidden.bs.toast', () => aviso.remove());
        toast.show();
    } else {
        aviso.classList.add('show');
        setTimeout(() => aviso.remove(), 6000);
    }
}

function mostrarFalloCarga(funcionReintentar, mensaje = 'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.') {
    const pantalla = document.querySelector('main.pantalla') || document.querySelector('.acceso-card') || document.querySelector('main');
    if (!pantalla) return;

    let banner = document.getElementById('falloCarga');
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'falloCarga';
        banner.setAttribute('role', 'alert');
        pantalla.prepend(banner);
    }

    banner.className = 'alert alert-danger d-flex flex-wrap align-items-center gap-2 mb-3';
    banner.innerHTML = `
        <i class="bi bi-wifi-off fs-5"></i>
        <div class="flex-grow-1">${esc(mensaje)}</div>
        <button type="button" class="btn btn-danger py-2"><i class="bi bi-arrow-clockwise me-1"></i>Reintentar</button>
    `;

    banner.querySelector('button').addEventListener('click', async () => {
        banner.remove();
        if (typeof funcionReintentar === 'function') {
            await funcionReintentar();
        }
    });

    // No dejar datos de ejemplo ni "Cargando…" en pantalla cuando falla
    for (let celda of document.querySelectorAll('[data-cargando]')) {
        celda.textContent = 'No se pudo cargar la información.';
    }
}

function limpiarDatosDeEjemplo() {
    const ruta = window.location.pathname.replace(/\\/g, '/');
    if (!ruta.includes('/estudiante/') && !ruta.includes('/admin/')) return;

    const usuario = obtenerUsuarioLocal();
    const nombreTopbar = document.querySelector('.topbar .dropdown button span.d-none');
    if (nombreTopbar) nombreTopbar.textContent = usuario ? `${usuario.nombre} ${usuario.apellido}` : '';
    const avatarTopbar = document.querySelector('.topbar .avatar');
    if (avatarTopbar && usuario && usuario.rol === 'estudiante') {
        avatarTopbar.textContent = obtenerIniciales(usuario.nombre, usuario.apellido);
    }

    const textoCargando = (colspan) =>
        `<tr><td colspan="${colspan}" class="text-center text-suave py-4" data-cargando>Cargando…</td></tr>`;

    for (let tabla of document.querySelectorAll('main table')) {
        const tbody = tabla.querySelector('tbody');
        if (!tbody) continue;
        const columnas = tabla.querySelectorAll('thead th').length || 1;
        tbody.innerHTML = textoCargando(columnas);
    }

    for (let lista of document.querySelectorAll('#listaHorario, #listaMovimientos')) {
        lista.innerHTML = '<li class="list-group-item px-0 text-suave" data-cargando>Cargando…</li>';
    }

    for (let valor of document.querySelectorAll('main .kpi .valor')) valor.textContent = '—';
    for (let sub of document.querySelectorAll('main .kpi .small')) sub.textContent = '';
    for (let dato of document.querySelectorAll('main .cmp-dato span, main dl.row dd')) dato.textContent = '—';
    for (let dato of document.querySelectorAll('main .resumen-fijo .d-flex.justify-content-between strong')) dato.textContent = '—';

    const totales = document.querySelectorAll('#totalMatricula, #totalComprobante');
    for (let total of totales) total.textContent = '';

    const codigoComprobante = document.querySelector('.cmp-cuerpo .mono.small');
    if (codigoComprobante) codigoComprobante.textContent = '';

    // Confirmar matrícula: datos del estudiante, total de UV y fecha límite de ejemplo
    if (ruta.endsWith('/confirmar.html')) {
        for (let dato of document.querySelectorAll('main .tarjeta-cuerpo strong')) dato.textContent = '—';
    }
    for (let dato of document.querySelectorAll('#formConfirmar .display-5, #formConfirmar .aviso-regla.warn strong')) {
        dato.textContent = '—';
    }

    // Perfil: tarjeta y campos se llenan solo con la respuesta de la API
    for (let dato of document.querySelectorAll('.avatar-lg, .avatar-lg + h2, .avatar-lg + h2 + .small')) dato.textContent = '';
    for (let campo of document.querySelectorAll('#formPerfil input')) campo.value = '';

    // Selección: reglas y aviso de pendientes del panel no deben mostrarse antes de validar con el servidor
    const reglas = document.getElementById('reglas');
    if (reglas) reglas.innerHTML = '';
    const btnContinuar = document.querySelector('.resumen-fijo a[href="confirmar.html"]');
    if (btnContinuar) btnContinuar.classList.add('disabled');
    const avisoPendiente = document.querySelector('main .aviso-regla.warn');
    if (avisoPendiente && ruta.endsWith('/panel.html')) avisoPendiente.style.display = 'none';
    if (ruta.endsWith('/estudiante/panel.html')) {
        const migas = document.querySelector('.encabezado .migas');
        if (migas) migas.textContent = '';
        document.querySelectorAll('.paso').forEach((paso, i) => {
            paso.classList.remove('hecho', 'actual');
            const num = paso.querySelector('.num');
            if (num) num.textContent = String(i + 1);
        });
    }

    for (let contenedor of document.querySelectorAll('#reporteDemanda, #reporteCarreras, #ocupacion')) {
        const titulo = contenedor.querySelector('h2');
        contenedor.innerHTML = `${titulo ? titulo.outerHTML : ''}<p class="text-suave small mb-0" data-cargando>Cargando…</p>`;
    }
}

// Fechas del período (se guardan como medianoche UTC): se muestran en UTC para no correr un día
function formatearFechaCorta(fechaIso) {
    if (!fechaIso) return '—';
    const fecha = new Date(fechaIso);
    if (isNaN(fecha.getTime())) return '—';
    return fecha.toLocaleDateString('es-HN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// Momentos con hora (p. ej. la confirmación de la matrícula): se muestran en la hora local
function formatearDiaLocal(fechaIso) {
    if (!fechaIso) return '—';
    const fecha = new Date(fechaIso);
    if (isNaN(fecha.getTime())) return '—';
    return fecha.toLocaleDateString('es-HN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatearFechaHora(fechaIso) {
    if (!fechaIso) return '—';
    const fecha = new Date(fechaIso);
    if (isNaN(fecha.getTime())) return '—';
    return fecha.toLocaleString('es-HN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatearHorarioTexto(horario = []) {
    if (!horario || horario.length === 0) return 'Sin horario';
    let dias = '';
    for (let bloque of horario) {
        dias += bloque.dia;
    }
    return `${dias} · ${horario[0].horaInicio}–${horario[0].horaFin}`;
}

function obtenerIniciales(nombre = '', apellido = '') {
    const n = nombre.trim() ? nombre.trim()[0] : '';
    const a = apellido.trim() ? apellido.trim()[0] : '';
    return (n + a).toUpperCase() || 'U';
}

function cerrarModalBootstrap(modalId) {
    const modalEl = document.getElementById(modalId);
    if (!modalEl || !window.bootstrap) return;
    const instancia = window.bootstrap.Modal.getInstance(modalEl);
    if (instancia) {
        instancia.hide();
    }
}

// =========================================================
// Protección de rutas y barra superior / menú lateral
// =========================================================

async function inicializarLayoutPrivado() {
    const ruta = window.location.pathname.replace(/\\/g, '/');
    const enEstudiante = ruta.includes('/estudiante/');
    const enAdmin = ruta.includes('/admin/');

    if (!enEstudiante && !enAdmin) return true;

    const usuario = obtenerUsuarioLocal();
    if (!usuario) {
        window.location.href = '../index.html';
        return false;
    }

    if (enAdmin && usuario.rol !== 'admin') {
        window.location.href = '../estudiante/panel.html';
        return false;
    }

    if (enEstudiante && usuario.rol !== 'estudiante') {
        window.location.href = '../admin/panel.html';
        return false;
    }

    // Actualizar datos del usuario en topbar
    const nombreTopbar = document.querySelector('.topbar .dropdown button span.d-none');
    if (nombreTopbar) {
        nombreTopbar.textContent = `${usuario.nombre} ${usuario.apellido}`;
    }

    const avatarTopbar = document.querySelector('.topbar .avatar');
    if (avatarTopbar && usuario.rol === 'estudiante') {
        avatarTopbar.textContent = obtenerIniciales(usuario.nombre, usuario.apellido);
    }

    // Enlaces de cerrar sesión
    const enlacesSalir = document.querySelectorAll('a[href="../index.html"]');
    for (let enlace of enlacesSalir) {
        enlace.addEventListener('click', () => {
            cerrarSesion();
        });
    }

    // Actualizar chip y pie con el período activo
    try {
        const resPeriodo = await peticionApi('/periods/active');
        if (resPeriodo.success && resPeriodo.data) {
            const p = resPeriodo.data;
            const chip = document.querySelector('.periodo-chip');
            if (chip) chip.textContent = p.nombre;

            const pieNombre = document.querySelector('.sidebar .pie .text-white');
            const pieEstado = document.querySelector('.sidebar .pie .estado');
            if (pieNombre) pieNombre.textContent = p.nombre;
            if (pieEstado) {
                pieEstado.textContent = p.estado === 'abierto' ? 'Matrícula abierta' : 'Matrícula cerrada';
                pieEstado.className = p.estado === 'abierto' ? 'estado estado-ok mt-2' : 'estado estado-error mt-2';
            }
        }
    } catch (error) {
        console.error(error);
    }

    return true;
}

// =========================================================
// Login y Registro
// =========================================================

async function cargarDatosPortadaLogin() {
    const datos = document.querySelectorAll('.acceso-hero .hero-dato .fs-4');
    if (datos.length < 3) return;

    try {
        const res = await peticionApi('/periods/active');
        if (res.success && res.data) {
            const p = res.data;
            const cierre = new Date(p.finMatricula);
            datos[0].textContent = p.nombre;
            datos[1].textContent = isNaN(cierre.getTime())
                ? '—'
                : cierre.toLocaleDateString('es-HN', { day: 'numeric', month: 'short', timeZone: 'UTC' }).replace('.', '');
            datos[2].textContent = `${p.maxCreditos || 18} UV`;
        }
    } catch (error) {
        console.error(error);
    }
}

function inicializarLogin() {
    const formEst = document.getElementById('formLoginEstudiante');
    const formAdm = document.getElementById('formLoginAdmin');
    const formRec = document.getElementById('formRecuperar');

    if (formEst || formAdm) {
        cargarDatosPortadaLogin();
    }

    if (formEst) {
        formEst.addEventListener('submit', async (e) => {
            e.preventDefault();
            mostrarAlerta('loginError', '');

            const identificador = document.getElementById('estUsuario').value;
            const password = document.getElementById('estPassword').value;

            try {
                const data = await peticionApi('/auth/login', 'POST', {
                    identificador,
                    password,
                    rol: 'estudiante'
                });

                if (data.success === true) {
                    guardarUsuarioLocal(data.data);
                    window.location.href = 'estudiante/panel.html';
                } else {
                    mostrarAlerta('loginError', data.message || 'Credenciales incorrectas');
                }
            } catch (error) {
                console.error(error);
                mostrarAlerta('loginError', 'No se pudo conectar con el servidor. Verifica que el backend esté activo.');
            }
        });
    }

    if (formAdm) {
        formAdm.addEventListener('submit', async (e) => {
            e.preventDefault();
            mostrarAlerta('loginError', '');

            const identificador = document.getElementById('admUsuario').value;
            const password = document.getElementById('admPassword').value;

            try {
                const data = await peticionApi('/auth/login', 'POST', {
                    identificador,
                    password,
                    rol: 'admin'
                });

                if (data.success === true) {
                    guardarUsuarioLocal(data.data);
                    window.location.href = 'admin/panel.html';
                } else {
                    mostrarAlerta('loginError', data.message || 'Credenciales incorrectas');
                }
            } catch (error) {
                console.error(error);
                mostrarAlerta('loginError', 'No se pudo conectar con el servidor. Verifica que el backend esté activo.');
            }
        });
    }

    if (formRec) {
        formRec.addEventListener('submit', (e) => {
            e.preventDefault();
            const correo = document.getElementById('recCorreo').value;
            cerrarModalBootstrap('modalRecuperar');
            mostrarAlerta('loginError', `Se envió un enlace simulado de recuperación a ${correo}.`, 'ok');
            formRec.reset();
        });
    }
}

async function cargarCarrerasRegistro() {
    const selectCarrera = document.getElementById('carrera');
    if (!selectCarrera) return;

    try {
        const data = await peticionApi('/careers');
        if (data.success === true) {
            selectCarrera.innerHTML = '<option value="">Selecciona…</option>';
            for (let carrera of data.data) {
                selectCarrera.innerHTML += `<option value="${carrera._id}">${esc(carrera.nombre)}</option>`;
            }
        } else {
            mostrarFalloCarga(cargarCarrerasRegistro, data.message || 'No se pudieron cargar las carreras.');
        }
    } catch (error) {
        console.error(error);
        selectCarrera.innerHTML = '<option value="">No se pudieron cargar las carreras</option>';
        mostrarFalloCarga(cargarCarrerasRegistro, 'No se pudieron cargar las carreras desde el servidor.');
    }
}

async function inicializarRegistro() {
    const formRegistro = document.getElementById('formRegistro');
    if (!formRegistro) return;

    // Las opciones de ejemplo del HTML no tienen id real; se reemplazan por las de la API
    const selectCarrera = document.getElementById('carrera');
    if (selectCarrera) selectCarrera.innerHTML = '<option value="">Cargando carreras…</option>';
    cargarCarrerasRegistro();

    formRegistro.addEventListener('submit', async (e) => {
        e.preventDefault();
        mostrarAlerta('registroError', '');

        const nombre = document.getElementById('nombres').value;
        const apellido = document.getElementById('apellidos').value;
        const correo = document.getElementById('correo').value;
        const numeroCuenta = document.getElementById('cuenta').value;
        const carreraId = document.getElementById('carrera').value;
        const password = document.getElementById('password').value;
        const password2 = document.getElementById('password2').value;

        if (password !== password2) {
            mostrarAlerta('registroError', 'Las contraseñas no coinciden.');
            return;
        }

        try {
            const data = await peticionApi('/auth/register', 'POST', {
                nombre,
                apellido,
                correo,
                numeroCuenta,
                carreraId,
                password
            });

            if (data.success === true) {
                guardarUsuarioLocal(data.data);
                window.location.href = 'estudiante/panel.html';
            } else {
                mostrarAlerta('registroError', data.message || 'No se pudo crear la cuenta');
            }
        } catch (error) {
            console.error(error);
            mostrarAlerta('registroError', 'Error de conexión con la API.');
        }
    });
}

// =========================================================
// Renderizado compartido de tabla de horario semanal
// =========================================================

function renderizarHorarioSemanal(seccionesConfirmadas = [], seccionesSeleccionadas = [], conflictos = []) {
    const listaMovil = document.getElementById('listaHorario');
    const tablaDesktopBody = document.querySelector('.tabla-horario tbody');

    const todas = [];
    for (let s of seccionesConfirmadas) {
        todas.push({ seccion: s, tipo: 'matriculada' });
    }
    for (let s of seccionesSeleccionadas) {
        todas.push({ seccion: s, tipo: 'seleccion' });
    }

    if (listaMovil) {
        listaMovil.innerHTML = '';
        if (todas.length === 0) {
            listaMovil.innerHTML = '<li class="list-group-item px-0 text-suave">No tienes asignaturas registradas aún.</li>';
        } else {
            const ordenadas = [...todas].sort((a, b) =>
                String(a.seccion.horario?.[0]?.horaInicio || '').localeCompare(String(b.seccion.horario?.[0]?.horaInicio || '')));
            for (let item of ordenadas) {
                const sec = item.seccion;
                const cod = sec.asignaturaId ? sec.asignaturaId.codigo : '';
                const badge = item.tipo === 'seleccion' ? ' · <span class="estado estado-aviso">En selección</span>' : '';
                listaMovil.innerHTML += `<li class="list-group-item px-0"><strong>${esc(sec.horario[0]?.horaInicio || '')}</strong> · ${esc(cod)} · ${esc(formatearHorarioTexto(sec.horario))} · ${esc(sec.aula)}${badge}</li>`;
            }
        }
    }

    if (tablaDesktopBody) {
        tablaDesktopBody.innerHTML = '';
        if (todas.length === 0) {
            tablaDesktopBody.innerHTML = '<tr><td colspan="7" class="text-center text-suave py-4">Sin clases en el horario</td></tr>';
            return;
        }

        const horasUnicas = [];
        for (let item of todas) {
            for (let b of item.seccion.horario || []) {
                if (!horasUnicas.includes(b.horaInicio)) {
                    horasUnicas.push(b.horaInicio);
                }
            }
        }
        horasUnicas.sort();

        const diasOrden = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'];
        const codigosConflicto = [];
        for (let c of conflictos) {
            codigosConflicto.push(c.seccionA);
            codigosConflicto.push(c.seccionB);
        }

        for (let hora of horasUnicas) {
            let fila = `<tr><th>${esc(hora)}</th>`;
            for (let dia of diasOrden) {
                let celda = '<td></td>';
                for (let item of todas) {
                    const sec = item.seccion;
                    const coincide = (sec.horario || []).some((b) => b.dia === dia && b.horaInicio === hora);
                    if (coincide) {
                        const cod = sec.asignaturaId ? sec.asignaturaId.codigo : '';
                        let claseCss = item.tipo === 'seleccion' ? 'clase seleccion' : 'clase';
                        if (codigosConflicto.includes(sec.codigoSeccion)) {
                            claseCss = 'clase choque';
                        }
                        celda = `<td class="${claseCss}">${esc(cod)}<small>${esc(sec.aula)}</small></td>`;
                    }
                }
                fila += celda;
            }
            fila += '</tr>';
            tablaDesktopBody.innerHTML += fila;
        }
    }
}

// =========================================================
// Vistas de Estudiante
// =========================================================

async function cargarPanelEstudiante() {
    const usuario = obtenerUsuarioLocal();
    if (!usuario) return;

    const tituloSaludo = document.querySelector('.encabezado h1');
    const migas = document.querySelector('.encabezado .migas');
    if (tituloSaludo) tituloSaludo.textContent = `Hola, ${usuario.nombre}`;

    try {
        const res = await peticionApi('/enrollments/me');
        if (!res.success) { mostrarFalloCarga(cargarPanelEstudiante, res.message || 'No se pudo obtener la información.'); return; }

        const { periodo, matricula, reglas } = res.data;
        const carreraNombre = usuario.carreraId ? usuario.carreraId.nombre : 'Estudiante';
        if (migas && periodo) {
            migas.textContent = `${periodo.nombre} · ${carreraNombre}`;
        }

        const seleccionadas = matricula && matricula.seccionesSeleccionadas ? matricula.seccionesSeleccionadas : [];
        const confirmadas = matricula && matricula.secciones ? matricula.secciones : [];

        // Aviso de selección pendiente
        const aviso = document.querySelector('.aviso-regla.warn');
        if (aviso) {
            if (seleccionadas.length > 0) {
                aviso.style.display = 'flex';
                aviso.querySelector('.flex-grow-1').innerHTML = `<strong>Tienes ${seleccionadas.length} asignatura(s) sin confirmar.</strong> La selección no reserva cupo hasta que confirmes.`;
            } else {
                aviso.style.display = 'none';
            }
        }

        // Tarjetas KPI
        const kpis = document.querySelectorAll('.kpi');
        if (kpis.length >= 4 && periodo) {
            kpis[0].querySelector('.valor').textContent = periodo.nombre;
            const sub0 = kpis[0].querySelector('.small');
            if (sub0) sub0.textContent = `Cierra el ${formatearFechaCorta(periodo.finMatricula)}`;

            const uvMat = reglas.creditosMatriculados;
            const maxUv = reglas.maxCreditos;
            const pct = maxUv > 0 ? Math.min(100, Math.round((uvMat / maxUv) * 100)) : 0;
            kpis[1].querySelector('.valor').innerHTML = `${uvMat} <span class="fs-6 text-suave">/ ${maxUv}</span>`;
            const barra = kpis[1].querySelector('.barra-uv span');
            if (barra) barra.style.width = `${pct}%`;

            const estadoTexto = !matricula || matricula.estado === 'provisional'
                ? 'Sin confirmar'
                : matricula.estado.charAt(0).toUpperCase() + matricula.estado.slice(1);
            kpis[2].querySelector('.valor').textContent = estadoTexto;
            const sub2 = kpis[2].querySelector('.small');
            if (sub2) sub2.textContent = matricula && matricula.codigoMatricula ? matricula.codigoMatricula : 'Pendiente';

            kpis[3].querySelector('.valor').textContent = formatearFechaCorta(periodo.limiteRetiro);
        }

        // Fechas importantes
        const dds = document.querySelectorAll('dl.row dd');
        if (dds.length >= 4 && periodo) {
            dds[0].textContent = formatearFechaCorta(periodo.inicioMatricula);
            dds[1].textContent = formatearFechaCorta(periodo.finMatricula);
            dds[2].textContent = formatearFechaCorta(periodo.fechaInicio);
            dds[3].textContent = formatearFechaCorta(periodo.limiteRetiro);
        }
         
        const pasos = document.querySelectorAll('.paso');
        if (pasos.length === 3) {
            let pasoActual = 0;
            if (seleccionadas.length > 0) pasoActual = 1;
            else if (matricula && matricula.codigoMatricula && confirmadas.length > 0) pasoActual = 3;

            pasos.forEach((paso, i) => {
                const num = paso.querySelector('.num');
                paso.classList.remove('hecho', 'actual');
                if (i < pasoActual) {
                    paso.classList.add('hecho');
                    num.innerHTML = '<i class="bi bi-check-lg"></i>';
                } else {
                    if (i === pasoActual) paso.classList.add('actual');
                    num.textContent = String(i + 1);
                }
            });
        }

        renderizarHorarioSemanal(confirmadas, [], []);
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarPanelEstudiante);

    }
}

async function cargarOfertaAcademica() {
    const contenedor = document.getElementById('resultados');
    if (!contenedor) return;

    // El backend solo devuelve la oferta del plan de estudios de la carrera del estudiante
    const usuarioOferta = obtenerUsuarioLocal();
    const textoPlan = document.getElementById('textoPlan');
    if (textoPlan && usuarioOferta && usuarioOferta.carreraId) {
        textoPlan.textContent = usuarioOferta.carreraId.nombre || '';
    }

    const selectPeriodo = document.getElementById('filtroPeriodoPlan');
    const busqueda = document.getElementById('filtroTexto')?.value || '';
    const periodoPlan = selectPeriodo?.value || '';
    const jornada = document.getElementById('filtroJornada')?.value || '';
    const soloConCupo = document.getElementById('filtroCupo')?.checked ? 'true' : 'false';

    contenedor.innerHTML = '<div class="tarjeta tarjeta-cuerpo text-center text-suave">Cargando oferta académica...</div>';

    try {
        const params = `?busqueda=${encodeURIComponent(busqueda)}&periodoPlan=${encodeURIComponent(periodoPlan)}&jornada=${encodeURIComponent(jornada)}&soloConCupo=${soloConCupo}`;
        const [resSec, resMat, resHist] = await Promise.all([
            peticionApi(`/sections${params}`),
            peticionApi('/enrollments/me'),
            peticionApi('/users/history')
        ]);

        if (!resSec.success) {
            contenedor.innerHTML = `<div class="aviso-regla error">${esc(resSec.message || 'Error al consultar la oferta')}</div>`;
            return;
        }

        const matricula = resMat.data ? resMat.data.matricula : null;
        const confirmadas = matricula && matricula.secciones ? matricula.secciones : [];
        const seleccionadas = matricula && matricula.seccionesSeleccionadas ? matricula.seccionesSeleccionadas : [];
        const aprobadas = resHist.data || [];

        const badgeSeleccion = document.querySelector('a[href="seleccion.html"] .badge');
        if (badgeSeleccion) {
            badgeSeleccion.textContent = seleccionadas.length;
        }

        const secciones = resSec.data || [];

        // Opciones del filtro "Período del plan" a partir de la oferta completa de la carrera
        const sinFiltros = !busqueda && !periodoPlan && !jornada && soloConCupo !== 'true';
        if (selectPeriodo && selectPeriodo.dataset.cargado !== '1' && sinFiltros) {
            const periodos = [...new Set(secciones.map((s) => s.asignaturaId?.periodoPlan).filter(Boolean))].sort((a, b) => a - b);
            let opciones = '<option value="">Todos</option>';
            for (let n of periodos) {
                opciones += `<option value="${n}">Período ${n}</option>`;
            }
            selectPeriodo.innerHTML = opciones;
            selectPeriodo.dataset.cargado = '1';
        }

        if (secciones.length === 0) {
            contenedor.innerHTML = '<div class="tarjeta vacio"><i class="bi bi-inbox"></i><p class="mt-2 mb-0">No se encontraron secciones con esos filtros.</p></div>';
            return;
        }

        // Agrupar secciones por asignatura
        const grupos = [];
        for (let sec of secciones) {
            const asig = sec.asignaturaId;
            if (!asig) continue;
            let grupo = grupos.find((g) => String(g.asignatura._id) === String(asig._id));
            if (!grupo) {
                grupo = { asignatura: asig, secciones: [] };
                grupos.push(grupo);
            }
            grupo.secciones.push(sec);
        }
        // Ordenadas como en el plan de estudios: por período y luego por código
        grupos.sort((a, b) => (a.asignatura.periodoPlan || 99) - (b.asignatura.periodoPlan || 99) || a.asignatura.codigo.localeCompare(b.asignatura.codigo));

        contenedor.innerHTML = '';
        for (let grupo of grupos) {
            const asig = grupo.asignatura;
            const yaMatriculada = confirmadas.some((s) => String(s.asignaturaId?._id || s.asignaturaId) === String(asig._id));
            const enSeleccion = seleccionadas.some((s) => String(s.asignaturaId?._id || s.asignaturaId) === String(asig._id));
            const yaAprobada = aprobadas.some((a) => String(a._id) === String(asig._id));

            let cumpleRequisitos = true;
            const codigosReq = [];
            for (let req of asig.prerrequisitos || []) {
                codigosReq.push(req.codigo);
                const tieneReq = aprobadas.some((a) => String(a._id) === String(req._id));
                if (!tieneReq) cumpleRequisitos = false;
            }

            let badgeEstado = '<span class="estado estado-ok">Disponible</span>';
            if (yaMatriculada) badgeEstado = '<span class="estado estado-info">Matriculada</span>';
            else if (enSeleccion) badgeEstado = '<span class="estado estado-aviso">En selección</span>';
            else if (yaAprobada) badgeEstado = '<span class="estado estado-neutro">Aprobada</span>';
            else if (!cumpleRequisitos) badgeEstado = '<span class="estado estado-error">Requisito pendiente</span>';

            const textoReq = codigosReq.length > 0 ? `Requisito: ${codigosReq.join(', ')}` : 'Sin requisitos';
            const textoPeriodo = asig.periodoPlan ? `Período ${asig.periodoPlan} del plan` : '';

            let filasHtml = '';
            for (let sec of grupo.secciones) {
                const disponibles = Math.max(0, sec.cupoMaximo - sec.cuposOcupados);
                const pct = sec.cupoMaximo > 0 ? Math.round((sec.cuposOcupados / sec.cupoMaximo) * 100) : 0;
                let claseBarra = '';
                if (pct >= 100) claseBarra = 'lleno';
                else if (pct >= 80) claseBarra = 'casi';

                const textoCupo = disponibles === 0
                    ? `<div class="cupo small text-danger">Sin cupos (${sec.cuposOcupados}/${sec.cupoMaximo})<div class="progress"><div class="progress-bar lleno" style="width: 100%"></div></div></div>`
                    : `<div class="cupo small">${disponibles} disponibles (${sec.cuposOcupados}/${sec.cupoMaximo})<div class="progress"><div class="progress-bar ${claseBarra}" style="width: ${pct}%"></div></div></div>`;

                let botonHtml = `<button type="button" class="btn btn-unah py-2" onclick="agregarSeccionOferta('${sec._id}')"><i class="bi bi-plus-lg"></i> Agregar</button>`;
                if (yaMatriculada) {
                    botonHtml = '<button type="button" class="btn btn-light py-2" disabled>Matriculada</button>';
                } else if (enSeleccion) {
                    botonHtml = '<a class="btn btn-outline-unah py-2" href="seleccion.html">Ver selección</a>';
                } else if (!cumpleRequisitos || yaAprobada) {
                    botonHtml = '<button type="button" class="btn btn-light py-2" disabled>No disponible</button>';
                } else if (disponibles === 0) {
                    botonHtml = '<button type="button" class="btn btn-light py-2" disabled>Sin cupos</button>';
                }

                filasHtml += `
                    <div class="seccion-row">
                        <div><div class="small text-suave">Sección</div><div class="sec">${esc(sec.codigoSeccion)}</div></div>
                        <div><div class="small text-suave">Docente</div>${esc(sec.docente)}</div>
                        <div><div class="small text-suave">Horario</div>${esc(formatearHorarioTexto(sec.horario))}</div>
                        <div><div class="small text-suave">Aula</div>${esc(sec.aula)}</div>
                        ${textoCupo}
                        ${botonHtml}
                    </div>
                `;
            }

            contenedor.innerHTML += `
                <article class="asig-card mb-3">
                    <div class="asig-head">
                        <div class="uv"><strong>${asig.creditos}</strong><small>UV</small></div>
                        <div>
                            <span class="codigo-asig">${esc(asig.codigo)}</span> <strong>${esc(asig.nombre)}</strong> ${badgeEstado}
                            <div class="small text-suave mt-1">${esc(textoPeriodo)} · ${esc(textoReq)}</div>
                        </div>
                    </div>
                    ${filasHtml}
                </article>
            `;
        }
    } catch (error) {
        console.error(error);
        contenedor.innerHTML = '<div class="tarjeta tarjeta-cuerpo text-center text-suave">No se pudo cargar la oferta académica.</div>';
        mostrarFalloCarga(cargarOfertaAcademica);
    }
}

async function agregarSeccionOferta(seccionId) {
    try {
        const res = await peticionApi('/enrollments/selection', 'POST', { seccionId });
        if (res.success === true) {
            window.location.href = 'seleccion.html';
        } else {
            notificar(res.message || 'No se pudo agregar la sección');
        }
    } catch (error) {
        console.error(error);
        notificar('Error de comunicación con el servidor.');
    }
}

async function cargarSeleccionProvisional() {
    const tabla = document.getElementById('tablaSeleccion');
    if (!tabla) return;

    const tbody = tabla.querySelector('tbody');
    tbody.innerHTML = '';

    try {
        const res = await peticionApi('/enrollments/me');
        if (!res.success) { mostrarFalloCarga(cargarSeleccionProvisional, res.message || 'No se pudo obtener la información.'); return; }

        const { matricula, reglas } = res.data;
        const confirmadas = matricula && matricula.secciones ? matricula.secciones : [];
        const seleccionadas = matricula && matricula.seccionesSeleccionadas ? matricula.seccionesSeleccionadas : [];

        if (seleccionadas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-suave py-4">No tienes asignaturas en tu selección provisional.</td></tr>';
        } else {
            for (let sec of seleccionadas) {
                const asig = sec.asignaturaId || {};
                const horarioTxt = formatearHorarioTexto(sec.horario);
                tbody.innerHTML += `
                    <tr>
                        <td class="px-1 px-md-2"><span class="codigo-asig">${esc(asig.codigo)}</span></td>
                        <td class="px-1 px-md-2">
                            ${esc(asig.nombre)}
                            <div class="small text-suave">${esc(sec.docente)}</div>
                            <div class="d-xl-none d-print-none small text-suave">Sec. ${esc(sec.codigoSeccion)} · ${esc(horarioTxt)} · ${esc(sec.aula)} · ${asig.creditos} UV</div>
                        </td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.codigoSeccion)}</td>
                        <td class="text-nowrap d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(horarioTxt)}</td>
                        <td class="text-nowrap d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.aula)}</td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${asig.creditos || 0}</td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2"><span class="estado estado-ok">Válida</span></td>
                        <td class="px-1 px-md-2">
                            <button type="button" class="btn btn-light text-danger py-2" data-bs-toggle="modal" data-bs-target="#modalQuitar" aria-label="Quitar ${esc(asig.codigo)}" onclick="prepararQuitarSeleccion('${sec._id}')">
                                <i class="bi bi-trash3"></i>
                            </button>
                        </td>
                    </tr>
                `;
            }
        }

        renderizarHorarioSemanal(confirmadas, seleccionadas, reglas.conflictosHorario || []);

        // Resumen lateral
        const resumen = document.querySelector('.resumen-fijo');
        if (resumen) {
            const filasResumen = resumen.querySelectorAll('.d-flex.justify-content-between strong');
            if (filasResumen.length >= 3) {
                filasResumen[0].textContent = `${reglas.creditosMatriculados} UV`;
                filasResumen[1].textContent = `+ ${reglas.creditosSeleccionados} UV`;
                filasResumen[2].textContent = `${reglas.totalCreditosProyectados} / ${reglas.maxCreditos}`;
            }

            const pct = reglas.maxCreditos > 0
                ? Math.min(100, Math.round((reglas.totalCreditosProyectados / reglas.maxCreditos) * 100))
                : 0;
            const barra = resumen.querySelector('.barra-uv span');
            if (barra) {
                barra.style.width = `${pct}%`;
                barra.className = !reglas.dentroDeLimiteCreditos ? 'excede' : (pct >= 80 ? 'casi' : '');
            }

            const divReglas = document.getElementById('reglas');
            if (divReglas) {
                const itemRegla = (ok, txtOk, txtErr) =>
                    `<div class="aviso-regla ${ok ? 'ok' : 'error'} mb-2"><i class="bi ${ok ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i>${ok ? txtOk : txtErr}</div>`;

                divReglas.innerHTML =
                    itemRegla(reglas.dentroDeLimiteCreditos, 'Créditos dentro del límite.', 'Supera el máximo de UV permitido.') +
                    itemRegla(reglas.sinChoquesHorario, 'Sin choques de horario.', 'Hay choque de horario entre secciones.') +
                    itemRegla(reglas.cuposDisponibles, 'Cupos disponibles.', 'Una sección seleccionada ya no tiene cupos.') +
                    itemRegla(reglas.prerrequisitosCumplidos, 'Prerrequisitos cumplidos.', 'Faltan prerrequisitos por aprobar.');
            }

            const btnContinuar = resumen.querySelector('a[href="confirmar.html"]');
            const todoValido = seleccionadas.length > 0 &&
                reglas.dentroDeLimiteCreditos &&
                reglas.sinChoquesHorario &&
                reglas.cuposDisponibles &&
                reglas.prerrequisitosCumplidos;

            if (btnContinuar) {
                if (todoValido) {
                    btnContinuar.classList.remove('disabled');
                } else {
                    btnContinuar.classList.add('disabled');
                }
            }
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarSeleccionProvisional);

    }
}

function prepararQuitarSeleccion(seccionId) {
    idGlobal = seccionId;
}

async function confirmarQuitarSeleccion() {
    if (!idGlobal) return;
    try {
        const res = await peticionApi(`/enrollments/selection/${idGlobal}`, 'DELETE');
        cerrarModalBootstrap('modalQuitar');
        if (res.success === true) {
            cargarSeleccionProvisional();
        } else {
            notificar(res.message || 'No se pudo quitar la asignatura');
        }
    } catch (error) {
        console.error(error);
        cerrarModalBootstrap('modalQuitar');
        notificar('Error de comunicación con el servidor. Inténtalo de nuevo.');
    }
}

async function cargarConfirmacionMatricula() {
    const tabla = document.getElementById('tablaConfirmar');
    const form = document.getElementById('formConfirmar');
    if (!tabla || !form) return;

    const usuario = obtenerUsuarioLocal();
    const tbody = tabla.querySelector('tbody');
    tbody.innerHTML = '';

    try {
        const res = await peticionApi('/enrollments/me');
        if (!res.success) { mostrarFalloCarga(cargarConfirmacionMatricula, res.message || 'No se pudo obtener la información.'); return; }

        const { periodo, matricula, reglas } = res.data;
        const datosCabecera = document.querySelectorAll('.pantalla .tarjeta-cuerpo strong');
        if (datosCabecera.length >= 3 && usuario && periodo) {
            datosCabecera[0].textContent = `${usuario.nombre} ${usuario.apellido}`;
            datosCabecera[1].textContent = usuario.numeroCuenta;
            datosCabecera[2].textContent = periodo.nombre;
        }

        const seleccionadas = matricula && matricula.seccionesSeleccionadas ? matricula.seccionesSeleccionadas : [];
        if (seleccionadas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-suave py-4">No tienes asignaturas pendientes por confirmar.</td></tr>';
        } else {
            for (let sec of seleccionadas) {
                const asig = sec.asignaturaId || {};
                const horarioTxt = formatearHorarioTexto(sec.horario);
                tbody.innerHTML += `
                    <tr>
                        <td class="px-1 px-md-2"><span class="codigo-asig">${esc(asig.codigo)}</span></td>
                        <td class="px-1 px-md-2">${esc(asig.nombre)}<div class="d-xl-none d-print-none small text-suave">Sec. ${esc(sec.codigoSeccion)} · ${esc(horarioTxt)} · ${esc(sec.aula)}</div></td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.codigoSeccion)}</td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(horarioTxt)}</td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.aula)}</td>
                        <td class="px-1 px-md-2">${asig.creditos || 0}</td>
                    </tr>
                `;
            }
        }

        const displayUv = form.querySelector('.display-5');
        if (displayUv) displayUv.textContent = `${reglas.totalCreditosProyectados} UV`;

        const pct = reglas.maxCreditos > 0
            ? Math.min(100, Math.round((reglas.totalCreditosProyectados / reglas.maxCreditos) * 100))
            : 0;
        const barra = form.querySelector('.barra-uv span');
        if (barra) barra.style.width = `${pct}%`;

        const avisoFecha = form.querySelector('.aviso-regla.warn strong');
        if (avisoFecha && periodo) {
            avisoFecha.textContent = formatearFechaCorta(periodo.limiteRetiro);
        }

        form.onsubmit = async (e) => {
            e.preventDefault();
            mostrarAlerta('confirmarError', '');

            if (seleccionadas.length === 0) {
                mostrarAlerta('confirmarError', 'Primero selecciona asignaturas en la oferta académica.');
                return;
            }

            try {
                const confirmacion = await peticionApi('/enrollments', 'POST', {});
                if (confirmacion.success === true) {
                    window.location.href = 'comprobante.html';
                } else {
                    mostrarAlerta('confirmarError', confirmacion.message || 'No se pudo confirmar la matrícula');
                }
            } catch (error) {
                console.error(error);
                mostrarAlerta('confirmarError', 'Error de comunicación con la API.');
            }
        };
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarConfirmacionMatricula);

    }
}

async function cargarMiMatricula() {
    const tabla = document.getElementById('tablaMatricula');
    if (!tabla) return;

    const tbody = tabla.querySelector('tbody');
    tbody.innerHTML = '';

    try {
        const res = await peticionApi('/enrollments/me');
        if (!res.success) { mostrarFalloCarga(cargarMiMatricula, res.message || 'No se pudo obtener la información.'); return; }

        const { periodo, matricula } = res.data;
        const secciones = matricula && matricula.secciones ? matricula.secciones : [];
        const fechaLimite = periodo ? new Date(periodo.limiteRetiro) : null;
        if (fechaLimite) fechaLimite.setHours(23, 59, 59, 999);
        const retiroPermitido = fechaLimite ? new Date() <= fechaLimite : false;

        const kpis = document.querySelectorAll('.kpi');
        if (kpis.length >= 3) {
            kpis[0].querySelector('.valor').textContent = matricula && matricula.codigoMatricula ? matricula.codigoMatricula : 'Sin confirmar';
            kpis[0].querySelector('.small').textContent = matricula && matricula.fechaConfirmacion
                ? `Confirmada el ${formatearDiaLocal(matricula.fechaConfirmacion)}`
                : 'Aún sin confirmar';

            kpis[1].querySelector('.valor').textContent = `${matricula ? matricula.totalCreditos : 0} UV`;
            kpis[1].querySelector('.small').textContent = `${secciones.length} asignatura(s)`;

            kpis[2].querySelector('.valor').textContent = retiroPermitido ? 'Permitido' : 'Cerrado';
            kpis[2].querySelector('.small').textContent = periodo ? `Hasta el ${formatearFechaCorta(periodo.limiteRetiro)}` : '';
        }

        if (secciones.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-suave py-4">No tienes asignaturas confirmadas en este período.</td></tr>';
        } else {
            for (let sec of secciones) {
                const asig = sec.asignaturaId || {};
                const horarioTxt = formatearHorarioTexto(sec.horario);
                const btnRetiro = retiroPermitido
                    ? `<button type="button" class="btn btn-outline-danger py-2" data-bs-toggle="modal" data-bs-target="#modalRetiro" onclick="prepararRetiro('${matricula._id}', '${sec._id}')">Retirar</button>`
                    : '<button type="button" class="btn btn-light py-2" disabled>Plazo vencido</button>';

                tbody.innerHTML += `
                    <tr>
                        <td class="px-1 px-md-2"><span class="codigo-asig">${esc(asig.codigo)}</span></td>
                        <td class="px-1 px-md-2">
                            ${esc(asig.nombre)}
                            <div class="small text-suave">${esc(sec.docente)}</div>
                            <div class="d-xl-none d-print-none small text-suave">Sec. ${esc(sec.codigoSeccion)} · ${esc(horarioTxt)} · ${esc(sec.aula)} · ${asig.creditos} UV</div>
                        </td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.codigoSeccion)}</td>
                        <td class="text-nowrap d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(horarioTxt)}</td>
                        <td class="text-nowrap d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.aula)}</td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${asig.creditos || 0}</td>
                        <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2"><span class="estado estado-ok">Matriculada</span></td>
                        <td class="px-1 px-md-2">${btnRetiro}</td>
                    </tr>
                `;
            }
        }

        const totalDiv = document.getElementById('totalMatricula');
        if (totalDiv) {
            totalDiv.textContent = `Total: ${matricula ? matricula.totalCreditos : 0} UV`;
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarMiMatricula);
    }
}

function prepararRetiro(matriculaId, seccionId) {
    idGlobal = matriculaId;
    idSecundarioGlobal = seccionId;
    mostrarAlerta('retiroError', '');
}

async function cargarComprobante() {
    const tabla = document.getElementById('tablaComprobante');
    if (!tabla) return;

    const tbody = tabla.querySelector('tbody');
    tbody.innerHTML = '';

    try {
        const resMe = await peticionApi('/enrollments/me');
        if (!resMe.success || !resMe.data.matricula || resMe.data.matricula.estado === 'provisional') {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-suave py-4">Aún no tienes una matrícula confirmada para generar comprobante.</td></tr>';
            const totalDiv = document.getElementById('totalComprobante');
            if (totalDiv) totalDiv.textContent = 'Total de unidades valorativas: 0';
            return;
        }

        const res = await peticionApi(`/enrollments/${resMe.data.matricula._id}/receipt`);
        if (!res.success) { mostrarFalloCarga(cargarComprobante, res.message || 'No se pudo obtener la información.'); return; }

        const m = res.data;
        const est = m.estudianteId || {};
        const per = m.periodoId || {};

        const subPeriodo = document.querySelector('.cmp-cuerpo h2 + .small');
        if (subPeriodo) subPeriodo.textContent = per.nombre || '';

        const badgeEstado = document.querySelector('.cmp-cuerpo .estado');
        if (badgeEstado) {
            badgeEstado.textContent = `Matrícula ${m.estado}`;
            badgeEstado.className = m.estado === 'cancelada' ? 'estado estado-error' : 'estado estado-ok';
        }

        const codigoDiv = document.querySelector('.cmp-cuerpo .mono.small');
        if (codigoDiv) codigoDiv.textContent = m.codigoMatricula || '';

        const datos = document.querySelectorAll('.cmp-dato span');
        if (datos.length >= 6) {
            datos[0].textContent = `${est.nombre || ''} ${est.apellido || ''}`;
            datos[1].textContent = est.numeroCuenta || '';
            datos[2].textContent = est.carreraId ? est.carreraId.nombre : '';
            datos[3].textContent = 'Ciudad Universitaria';
            datos[4].textContent = formatearFechaHora(m.fechaConfirmacion);
            datos[5].textContent = formatearFechaHora(m.updatedAt);
        }

        for (let sec of m.secciones || []) {
            const asig = sec.asignaturaId || {};
            let dias = '';
            for (let b of sec.horario || []) dias += b.dia;
            const hora = sec.horario && sec.horario[0] ? `${sec.horario[0].horaInicio}–${sec.horario[0].horaFin}` : '';

            tbody.innerHTML += `
                <tr>
                    <td class="px-1 px-md-2">${esc(asig.codigo)}</td>
                    <td class="px-1 px-md-2">${esc(asig.nombre)}<div class="d-md-none d-print-none small text-suave">Sec. ${esc(sec.codigoSeccion)} · ${esc(dias)} · ${esc(hora)} · ${esc(sec.aula)} · ${esc(sec.docente)}</div></td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.codigoSeccion)}</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">${esc(dias)}</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">${esc(hora)}</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.aula)}</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.docente)}</td>
                    <td class="px-1 px-md-2">${asig.creditos || 0}</td>
                </tr>
            `;
        }

        for (let sec of m.seccionesRetiradas || []) {
            const asig = sec.asignaturaId || {};
            tbody.innerHTML += `
                <tr class="tachado">
                    <td class="px-1 px-md-2">${esc(asig.codigo)}</td>
                    <td class="px-1 px-md-2">${esc(asig.nombre)} (Retirada)</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.codigoSeccion)}</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">—</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">—</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.aula)}</td>
                    <td class="d-none d-md-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.docente)}</td>
                    <td class="px-1 px-md-2">0</td>
                </tr>
            `;
        }

        const totalDiv = document.getElementById('totalComprobante');
        if (totalDiv) {
            totalDiv.textContent = `Total de unidades valorativas: ${m.totalCreditos}`;
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarComprobante);

    }
}

async function cargarHistorialEstudiante() {
    const listaMov = document.getElementById('listaMovimientos');
    const tablaHist = document.getElementById('tablaHistorial');
    if (!listaMov && !tablaHist) return;

    try {
        const [resMov, resHist] = await Promise.all([
            peticionApi('/enrollments/movements'),
            peticionApi('/users/history')
        ]);

        if (listaMov && resMov.success) {
            listaMov.innerHTML = '';
            if (resMov.data.length === 0) {
                listaMov.innerHTML = '<li class="text-suave">No hay movimientos registrados en este período.</li>';
            } else {
                for (let mov of resMov.data) {
                    const esMatricula = mov.accion === 'matricular';
                    const sec = mov.seccionId || {};
                    const asig = sec.asignaturaId || {};
                    const autor = mov.realizadoPor ? `${mov.realizadoPor.nombre} (${mov.realizadoPor.rol})` : 'Estudiante';

                    listaMov.innerHTML += `
                        <li>
                            <span class="punto ${esMatricula ? 'bg-success' : 'bg-danger'}">
                                <i class="bi ${esMatricula ? 'bi-plus-lg' : 'bi-dash-lg'}"></i>
                            </span>
                            <strong>${esMatricula ? 'Matrícula' : 'Retiro'}</strong> ·
                            <span class="codigo-asig">${esc(asig.codigo)}</span> ${esc(asig.nombre)} (Sec. ${esc(sec.codigoSeccion)})
                            <div class="small text-suave">${formatearFechaHora(mov.createdAt)} · Motivo: ${esc(mov.motivo || '—')} · Por: ${esc(autor)}</div>
                        </li>
                    `;
                }
            }
        }

        if (tablaHist && resHist.success) {
            const tbody = tablaHist.querySelector('tbody');
            tbody.innerHTML = '';
            if (resHist.data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center text-suave py-3">Sin historial previo</td></tr>';
            } else {
                for (let asig of resHist.data) {
                    tbody.innerHTML += `
                        <tr>
                            <td class="px-1 px-md-2"><span class="codigo-asig">${esc(asig.codigo)}</span></td>
                            <td class="px-1 px-md-2">${esc(asig.nombre)}</td>
                            <td class="px-1 px-md-2">${asig.creditos}</td>
                            <td class="px-1 px-md-2"><span class="estado estado-ok">APR</span></td>
                        </tr>
                    `;
                }
            }
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarHistorialEstudiante);
    }
}

async function cargarPerfilEstudiante() {
    const formPerfil = document.getElementById('formPerfil');
    const formPass = document.getElementById('formPassword');
    if (!formPerfil) return;

    try {
        const res = await peticionApi('/users/profile');
        if (res.success && res.data) {
            const u = res.data;
            const avatarLg = document.querySelector('.avatar-lg');
            const nombreCard = document.querySelector('.avatar-lg + h2');
            const carreraCard = document.querySelector('.avatar-lg + h2 + .small');

            if (avatarLg) avatarLg.textContent = obtenerIniciales(u.nombre, u.apellido);
            if (nombreCard) nombreCard.textContent = `${u.nombre} ${u.apellido}`;
            if (carreraCard) carreraCard.textContent = u.carreraId ? u.carreraId.nombre : '';

            document.getElementById('nombres').value = u.nombre || '';
            document.getElementById('apellidos').value = u.apellido || '';
            document.getElementById('cuenta').value = u.numeroCuenta || '';
            document.getElementById('correo').value = u.correo || '';
            document.getElementById('telefono').value = u.telefono || '';
            document.getElementById('correoPersonal').value = u.correoPersonal || '';
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarPerfilEstudiante);
    }

    formPerfil.onsubmit = async (e) => {
        e.preventDefault();
        const telefono = document.getElementById('telefono').value;
        const correoPersonal = document.getElementById('correoPersonal').value;

        try {
            const res = await peticionApi('/users/profile', 'PUT', { telefono, correoPersonal });
            if (res.success === true) {
                guardarUsuarioLocal(res.data);
                notificar('Datos personales actualizados correctamente.', 'ok');
            } else {
                notificar(res.message || 'No se pudo actualizar el perfil');
            }
        } catch (error) {
            console.error(error);
            notificar('Error de comunicación con el servidor. Inténtalo de nuevo.');
        }
    };

    if (formPass) {
        formPass.onsubmit = async (e) => {
            e.preventDefault();
            const passwordActual = document.getElementById('passActual').value;
            const passwordNueva = document.getElementById('passNueva').value;
            const passConfirmar = document.getElementById('passConfirmar').value;

            if (passwordNueva !== passConfirmar) {
                notificar('La nueva contraseña y su confirmación no coinciden.');
                return;
            }

            try {
                const res = await peticionApi('/auth/password', 'PUT', { passwordActual, passwordNueva });
                if (res.success === true) {
                    notificar('Contraseña actualizada correctamente.', 'ok');
                    formPass.reset();
                } else {
                    notificar(res.message || 'Error al cambiar contraseña');
                }
            } catch (error) {
                console.error(error);
                notificar('Error de comunicación con el servidor. Inténtalo de nuevo.');
            }
        };
    }
}

// =========================================================
// Vistas de Administrador
// =========================================================

async function cargarPanelAdmin() {
    const seccionOcupacion = document.getElementById('ocupacion');
    if (!seccionOcupacion) return;

    try {
        const res = await peticionApi('/reports/summary');
        if (!res.success) { mostrarFalloCarga(cargarPanelAdmin, res.message || 'No se pudo obtener la información.'); return; }

        const d = res.data;
        const kpis = document.querySelectorAll('.kpi');
        if (kpis.length >= 4) {
            kpis[0].querySelector('.valor').textContent = d.cuposOcupados;
            kpis[1].querySelector('.valor').textContent = d.seccionesActivas;
            kpis[2].querySelector('.valor').textContent = d.seccionesLlenas;
            kpis[3].querySelector('.valor').textContent = `${d.ocupacionPromedio}%`;
        }

        let htmlBarras = `<div class="d-flex justify-content-between mb-3"><h2 class="tarjeta-titulo">Ocupación de secciones</h2><a href="reportes.html" class="small">Ver reportes</a></div>`;
        for (let s of d.seccionesDestacadas || []) {
            const cod = s.asignatura ? s.asignatura.codigo : '';
            let clase = '';
            if (s.porcentajeOcupacion >= 100) clase = 'lleno';
            else if (s.porcentajeOcupacion >= 80) clase = 'casi';

            htmlBarras += `
                <div class="cupo mb-3">
                    <div class="d-flex justify-content-between small">
                        <span>${esc(cod)} · ${esc(s.codigoSeccion)}</span>
                        <strong>${s.cuposOcupados}/${s.cupoMaximo}</strong>
                    </div>
                    <div class="progress"><div class="progress-bar ${clase}" style="width: ${s.porcentajeOcupacion}%"></div></div>
                </div>
            `;
        }
        seccionOcupacion.innerHTML = htmlBarras;

        if (d.periodo) {
            const cardPeriodo = seccionOcupacion.parentElement.nextElementSibling?.querySelector('.tarjeta');
            if (cardPeriodo) {
                cardPeriodo.querySelector('.fw-bold.fs-5').textContent = d.periodo.nombre;
                cardPeriodo.querySelector('.small.text-suave').textContent = `${formatearFechaCorta(d.periodo.inicioMatricula)} – ${formatearFechaCorta(d.periodo.finMatricula)}`;
                const estSpan = cardPeriodo.querySelector('.estado');
                if (estSpan) {
                    estSpan.textContent = d.periodo.estado === 'abierto' ? 'Abierto' : 'Cerrado';
                    estSpan.className = d.periodo.estado === 'abierto' ? 'estado estado-ok' : 'estado estado-error';
                }
            }
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarPanelAdmin);
    }
}

async function obtenerAsignaturasAdmin() {
    const tabla = document.getElementById('tablaAsignaturas');
    if (!tabla) return;

    const busqueda = document.getElementById('buscarAsignatura')?.value || '';
    await llenarFiltroCarreras('filtroCarreraAsig');
    const carreraFiltro = document.getElementById('filtroCarreraAsig')?.value || '';
    const tbody = tabla.querySelector('tbody');
    const turno = ++turnosBusqueda.obtenerAsignaturasAdmin;

    try {
        const resAsig = await peticionApi(`/subjects?incluirInactivas=true&busqueda=${encodeURIComponent(busqueda)}&carreraId=${encodeURIComponent(carreraFiltro)}`);

        if (turno !== turnosBusqueda.obtenerAsignaturasAdmin) return;
        tbody.innerHTML = '';

        if (!resAsig.success) { mostrarFalloCarga(obtenerAsignaturasAdmin, resAsig.message || 'No se pudo obtener la información.'); return; }

        if (resAsig.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-suave py-4">No se encontraron asignaturas.</td></tr>';
        }

        for (let asig of resAsig.data) {
            // Carreras donde aparece (con su período) y requisitos de cada plan
            const planes = asig.planes || [];
            const carreraNombre = planes.map((p) => `${p.carreraId ? p.carreraId.codigo : '?'} P${p.periodo}`).join(', ') || '—';
            const reqTexto = planes
                .filter((p) => (p.prerrequisitos || []).length > 0)
                .map((p) => `${p.carreraId ? p.carreraId.codigo : '?'}: ${(p.prerrequisitos || []).map((r) => r.codigo).join(', ')}`)
                .join(' · ') || '—';
            const badge = asig.activa
                ? '<span class="estado estado-ok">Activa</span>'
                : '<span class="estado estado-neutro">Inactiva</span>';
            const iconoToggle = asig.activa ? 'bi-toggle-on text-danger' : 'bi-toggle-off text-success';

            tbody.innerHTML += `
                <tr>
                    <td class="px-1 px-md-2"><span class="codigo-asig">${esc(asig.codigo)}</span></td>
                    <td class="px-1 px-md-2">
                        ${esc(asig.nombre)}
                        <div class="d-xl-none d-print-none small text-suave">${esc(carreraNombre)} · ${asig.creditos} UV · Requisitos: ${esc(reqTexto)} · ${badge}</div>
                    </td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(carreraNombre)}</td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${asig.creditos}</td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(reqTexto)}</td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${badge}</td>
                    <td class="text-nowrap px-1 px-md-2">
                        <button type="button" class="btn btn-light py-2" data-bs-toggle="modal" data-bs-target="#modalAsignatura" aria-label="Editar ${esc(asig.codigo)}" onclick="editarAsignatura('${asig._id}')">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button type="button" class="btn btn-light py-2" data-bs-toggle="modal" data-bs-target="#modalEstado" aria-label="${asig.activa ? 'Desactivar' : 'Activar'} ${esc(asig.codigo)}" onclick="prepararEstadoAsignatura('${asig._id}', ${!asig.activa})">
                            <i class="bi ${iconoToggle}"></i>
                        </button>
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(obtenerAsignaturasAdmin);
    }
}

function limpiarFormularioAsignatura() {
    idGlobal = null;
    isEdit = false;
    const form = document.getElementById('formAsignatura');
    if (form) form.reset();
    const titulo = document.getElementById('tituloAsignatura');
    if (titulo) titulo.textContent = 'Nueva asignatura';
    pintarPlanesFormulario([]);
    mostrarAlerta('asignaturaError', '');
}

// Fila del formulario: carrera, período del plan y requisitos (códigos separados por coma)
function filaPlanHtml(plan = {}) {
    const idCarrera = plan.carreraId ? String(plan.carreraId._id || plan.carreraId) : '';
    let opciones = '<option value="">Selecciona…</option>';
    for (let c of carrerasCache || []) {
        const inactiva = c.activa === false ? ' (inactiva)' : '';
        opciones += `<option value="${c._id}" ${String(c._id) === idCarrera ? 'selected' : ''}>${esc(c.codigo)} · ${esc(c.nombre)}${inactiva}</option>`;
    }
    const requisitos = (plan.prerrequisitos || []).map((r) => r.codigo || '').filter(Boolean).join(', ');
    return `
        <div class="row g-2 align-items-end fila-plan mb-2">
            <div class="col-12 col-md-5"><label class="form-label small mb-1">Carrera</label><select class="form-select plan-carrera" aria-label="Carrera" required>${opciones}</select></div>
            <div class="col-4 col-md-2"><label class="form-label small mb-1">Período</label><input class="form-control plan-periodo" type="number" min="1" max="20" aria-label="Período del plan" required value="${plan.periodo || ''}"></div>
            <div class="col-6 col-md-4"><label class="form-label small mb-1">Requisitos</label><input class="form-control plan-requisitos" aria-label="Requisitos" placeholder="Ej.: MM-110, MM-111" value="${esc(requisitos)}"></div>
            <div class="col-2 col-md-1 text-end"><button type="button" class="btn btn-light py-2 btn-quitar-plan" aria-label="Quitar esta carrera"><i class="bi bi-trash"></i></button></div>
        </div>
    `;
}

function pintarPlanesFormulario(planes = []) {
    const contenedor = document.getElementById('planesAsignatura');
    if (!contenedor) return;
    const lista = planes.length > 0 ? planes : [{}];
    contenedor.innerHTML = lista.map((p) => filaPlanHtml(p)).join('');
}

function leerPlanesFormulario() {
    const planes = [];
    for (let fila of document.querySelectorAll('#planesAsignatura .fila-plan')) {
        planes.push({
            carreraId: fila.querySelector('.plan-carrera').value,
            periodo: Number(fila.querySelector('.plan-periodo').value),
            prerrequisitos: fila.querySelector('.plan-requisitos').value
                .split(',')
                .map((codigo) => codigo.trim().toUpperCase())
                .filter(Boolean)
        });
    }
    return planes;
}

async function editarAsignatura(id) {
    idGlobal = id;
    isEdit = true;
    const titulo = document.getElementById('tituloAsignatura');
    if (titulo) titulo.textContent = 'Editar asignatura';
    mostrarAlerta('asignaturaError', '');

    try {
        const res = await peticionApi(`/subjects/${id}`);
        if (res.success && res.data) {
            const a = res.data;
            document.getElementById('codigo').value = a.codigo;
            document.getElementById('nombre').value = a.nombre;
            document.getElementById('uv').value = a.creditos;
            document.getElementById('descripcion').value = a.descripcion || '';
            await obtenerCarrerasCache();
            pintarPlanesFormulario(a.planes || []);
        }
    } catch (error) {
        console.error(error);
    }
}

function prepararEstadoAsignatura(id, nuevoEstado) {
    idGlobal = id;
    estadoGlobal = nuevoEstado;
}

async function obtenerSeccionesAdmin() {
    const tabla = document.getElementById('tablaSecciones');
    if (!tabla) return;

    const busqueda = document.getElementById('buscarSeccion')?.value || '';
    await llenarFiltroCarreras('filtroCarreraSec');
    const carreraFiltro = document.getElementById('filtroCarreraSec')?.value || '';
    const tbody = tabla.querySelector('tbody');
    const turno = ++turnosBusqueda.obtenerSeccionesAdmin;

    try {
        const [resSec, resAsig] = await Promise.all([
            peticionApi(`/sections?incluirInactivas=true&busqueda=${encodeURIComponent(busqueda)}&carreraId=${encodeURIComponent(carreraFiltro)}`),
            peticionApi('/subjects')
        ]);

        const selAsig = document.getElementById('asignatura');
        if (selAsig && resAsig.success && selAsig.dataset.cargado !== '1') {
            selAsig.innerHTML = '<option value="">Selecciona…</option>';
            for (let a of resAsig.data) {
                selAsig.innerHTML += `<option value="${a._id}">${esc(a.codigo)} · ${esc(a.nombre)}</option>`;
            }
            selAsig.dataset.cargado = '1';
        }

        if (turno !== turnosBusqueda.obtenerSeccionesAdmin) return;
        tbody.innerHTML = '';

        if (!resSec.success) { mostrarFalloCarga(obtenerSeccionesAdmin, resSec.message || 'No se pudo obtener la información.'); return; }

        if (resSec.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-suave py-4">No se encontraron secciones.</td></tr>';
        }

        for (let sec of resSec.data) {
            const asig = sec.asignaturaId || {};
            const horarioTxt = formatearHorarioTexto(sec.horario);
            const pct = sec.cupoMaximo > 0 ? Math.round((sec.cuposOcupados / sec.cupoMaximo) * 100) : 0;
            let claseBarra = '';
            if (pct >= 100) claseBarra = 'lleno';
            else if (pct >= 80) claseBarra = 'casi';

            const badge = sec.activa
                ? '<span class="estado estado-ok">Activa</span>'
                : '<span class="estado estado-neutro">Inactiva</span>';
            const iconoToggle = sec.activa ? 'bi-toggle-on text-danger' : 'bi-toggle-off text-success';

            tbody.innerHTML += `
                <tr>
                    <td class="px-1 px-md-2">
                        <span class="codigo-asig">${esc(asig.codigo)}</span>
                        <div class="d-xl-none d-print-none small text-suave">${esc(sec.docente)} · ${esc(horarioTxt)} · ${esc(sec.aula)} · Cupo: ${sec.cuposOcupados}/${sec.cupoMaximo} · ${badge}</div>
                    </td>
                    <td class="px-1 px-md-2">${esc(sec.codigoSeccion)}</td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.docente)}</td>
                    <td class="text-nowrap d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(horarioTxt)}</td>
                    <td class="text-nowrap d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.aula)}</td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">
                        <div class="cupo small">${sec.cuposOcupados}/${sec.cupoMaximo}<div class="progress"><div class="progress-bar ${claseBarra}" style="width: ${pct}%"></div></div></div>
                    </td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${badge}</td>
                    <td class="text-nowrap px-1 px-md-2">
                        <button type="button" class="btn btn-light py-2" data-bs-toggle="modal" data-bs-target="#modalSeccion" aria-label="Editar sección ${esc(sec.codigoSeccion)}" onclick="editarSeccion('${sec._id}')">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button type="button" class="btn btn-light py-2" data-bs-toggle="modal" data-bs-target="#modalEstado" aria-label="${sec.activa ? 'Desactivar' : 'Activar'} sección ${esc(sec.codigoSeccion)}" onclick="prepararEstadoSeccion('${sec._id}', ${!sec.activa})">
                            <i class="bi ${iconoToggle}"></i>
                        </button>
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(obtenerSeccionesAdmin);
    }
}

function limpiarFormularioSeccion() {
    idGlobal = null;
    isEdit = false;
    const form = document.getElementById('formSeccion');
    if (form) form.reset();
    const titulo = document.getElementById('tituloSeccion');
    if (titulo) titulo.textContent = 'Nueva sección';
    mostrarAlerta('seccionError', '');
}

async function editarSeccion(id) {
    idGlobal = id;
    isEdit = true;
    const titulo = document.getElementById('tituloSeccion');
    if (titulo) titulo.textContent = 'Editar sección';
    mostrarAlerta('seccionError', '');

    try {
        const res = await peticionApi(`/sections/${id}`);
        if (res.success && res.data) {
            const s = res.data;
            document.getElementById('asignatura').value = s.asignaturaId ? s.asignaturaId._id : '';
            document.getElementById('seccion').value = s.codigoSeccion;
            document.getElementById('docente').value = s.docente;
            document.getElementById('aula').value = s.aula;
            document.getElementById('cupo').value = s.cupoMaximo;

            const diasActivos = (s.horario || []).map((b) => b.dia);
            const mapaDias = { Lu: 'diaLu', Ma: 'diaMa', Mi: 'diaMi', Ju: 'diaJu', Vi: 'diaVi', Sa: 'diaSa' };
            for (let clave in mapaDias) {
                const chk = document.getElementById(mapaDias[clave]);
                if (chk) chk.checked = diasActivos.includes(clave);
            }

            if (s.horario && s.horario[0]) {
                document.getElementById('inicio').value = s.horario[0].horaInicio;
                document.getElementById('fin').value = s.horario[0].horaFin;
            }
        }
    } catch (error) {
        console.error(error);
    }
}

function prepararEstadoSeccion(id, nuevoEstado) {
    idGlobal = id;
    estadoGlobal = nuevoEstado;
}

async function cargarPeriodoAdmin() {
    const form = document.getElementById('formPeriodo');
    if (!form) return;

    try {
        const res = await peticionApi('/periods/active');
        if (res.success && res.data) {
            const p = res.data;
            idGlobal = p._id;
            estadoGlobal = p.estado === 'abierto' ? 'cerrado' : 'abierto';

            document.getElementById('nombrePeriodo').value = p.nombre || '';
            document.getElementById('maxUV').value = p.maxCreditos || 18;
            document.getElementById('inicioMatricula').value = p.inicioMatricula ? p.inicioMatricula.split('T')[0] : '';
            document.getElementById('finMatricula').value = p.finMatricula ? p.finMatricula.split('T')[0] : '';
            document.getElementById('inicioClases').value = p.fechaInicio ? p.fechaInicio.split('T')[0] : '';
            document.getElementById('limiteRetiro').value = p.limiteRetiro ? p.limiteRetiro.split('T')[0] : '';

            const icono = document.querySelector('.col-lg-4 section i');
            const tituloEst = document.querySelector('.col-lg-4 section h2');
            const btnToggle = document.querySelector('.col-lg-4 section button');
            const btnModal = document.getElementById('btnCerrarPeriodo');
            const tituloModal = document.getElementById('tituloPeriodo');
            const cuerpoModal = document.querySelector('#modalPeriodo .modal-body');
            if (cuerpoModal) {
                cuerpoModal.textContent = p.estado === 'abierto'
                    ? 'Los estudiantes ya no podrán agregar ni confirmar asignaturas. ¿Deseas continuar?'
                    : 'Los estudiantes podrán volver a agregar y confirmar asignaturas. ¿Deseas continuar?';
            }

            if (p.estado === 'abierto') {
                if (icono) icono.className = 'bi bi-unlock-fill fs-1 text-success';
                if (tituloEst) tituloEst.textContent = 'Matrícula abierta';
                if (btnToggle) {
                    btnToggle.textContent = 'Cerrar matrícula';
                    btnToggle.className = 'btn btn-outline-danger w-100 py-2';
                }
                if (tituloModal) tituloModal.textContent = 'Cerrar matrícula';
                if (btnModal) {
                    btnModal.textContent = 'Cerrar matrícula';
                    btnModal.className = 'btn btn-danger py-2';
                }
            } else {
                if (icono) icono.className = 'bi bi-lock-fill fs-1 text-danger';
                if (tituloEst) tituloEst.textContent = 'Matrícula cerrada';
                if (btnToggle) {
                    btnToggle.textContent = 'Abrir matrícula';
                    btnToggle.className = 'btn btn-outline-success w-100 py-2';
                }
                if (tituloModal) tituloModal.textContent = 'Abrir matrícula';
                if (btnModal) {
                    btnModal.textContent = 'Abrir matrícula';
                    btnModal.className = 'btn btn-success py-2';
                }
            }
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarPeriodoAdmin);
    }

    form.onsubmit = async (e) => {
        e.preventDefault();
        mostrarAlerta('periodoError', '');

        const inicioClases = document.getElementById('inicioClases').value;
        const body = {
            nombre: document.getElementById('nombrePeriodo').value,
            maxCreditos: Number(document.getElementById('maxUV').value),
            inicioMatricula: document.getElementById('inicioMatricula').value,
            finMatricula: document.getElementById('finMatricula').value,
            fechaInicio: inicioClases,
            limiteRetiro: document.getElementById('limiteRetiro').value
        };

        try {
            const res = await peticionApi(`/periods/${idGlobal}`, 'PUT', body);
            if (res.success === true) {
                mostrarAlerta('periodoError', 'Configuración del período guardada correctamente.', 'ok');
                inicializarLayoutPrivado();
            } else {
                mostrarAlerta('periodoError', res.message || 'Error al guardar período');
            }
        } catch (error) {
            console.error(error);
            mostrarAlerta('periodoError', 'Error de comunicación con la API.');
        }
    };
}

async function obtenerEstudiantesAdmin() {
    const tabla = document.getElementById('tablaEstudiantes');
    if (!tabla) return;

    const busqueda = document.getElementById('buscarEstudiante')?.value || '';
    await llenarFiltroCarreras('filtroCarreraEst');
    const carreraFiltro = document.getElementById('filtroCarreraEst')?.value || '';
    const tbody = tabla.querySelector('tbody');
    const turno = ++turnosBusqueda.obtenerEstudiantesAdmin;

    try {
        const res = await peticionApi(`/users/students?busqueda=${encodeURIComponent(busqueda)}&carreraId=${encodeURIComponent(carreraFiltro)}`);
        if (turno !== turnosBusqueda.obtenerEstudiantesAdmin) return;
        tbody.innerHTML = '';

        if (!res.success) { mostrarFalloCarga(obtenerEstudiantesAdmin, res.message || 'No se pudo obtener la información.'); return; }

        if (res.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-suave py-4">No se encontraron estudiantes.</td></tr>';
        }

        for (let est of res.data) {
            const carreraNombre = est.carreraId ? est.carreraId.nombre : '—';
            const uv = est.matricula ? est.matricula.totalCreditos : 0;
            let badge = '<span class="estado estado-neutro">Sin matrícula</span>';

            if (est.matricula) {
                if (est.matricula.estado === 'confirmada') badge = '<span class="estado estado-ok">Confirmada</span>';
                else if (est.matricula.estado === 'modificada') badge = '<span class="estado estado-aviso">Modificada</span>';
                else if (est.matricula.estado === 'provisional') badge = '<span class="estado estado-info">En selección</span>';
            }

            tbody.innerHTML += `
                <tr>
                    <td class="mono d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(est.numeroCuenta)}</td>
                    <td class="px-1 px-md-2">
                        ${esc(est.nombre)} ${esc(est.apellido)}
                        <div class="d-xl-none d-print-none small text-suave">${esc(est.numeroCuenta)} · ${esc(carreraNombre)} · ${uv} UV</div>
                    </td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(carreraNombre)}</td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${uv}</td>
                    <td class="px-1 px-md-2">${badge}</td>
                    <td class="px-1 px-md-2">
                        <button type="button" class="btn btn-light py-2" data-bs-toggle="modal" data-bs-target="#modalEstudiante" onclick="verDetalleEstudiante('${est._id}')">Ver</button>
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(obtenerEstudiantesAdmin);
    }
}

async function verDetalleEstudiante(id) {
    const contenedor = document.getElementById('detalleEstudiante');
    if (!contenedor) return;
    contenedor.innerHTML = '<p class="text-suave mb-0">Cargando detalle...</p>';

    try {
        const res = await peticionApi(`/users/students/${id}`);
        if (res.success && res.data) {
            const { estudiante, matricula } = res.data;
            let lista = '<p class="text-suave small mb-0">Este estudiante no tiene asignaturas confirmadas en el período actual.</p>';

            if (matricula && matricula.secciones && matricula.secciones.length > 0) {
                lista = '<ul class="list-group">';
                for (let sec of matricula.secciones) {
                    const asig = sec.asignaturaId || {};
                    lista += `<li class="list-group-item">${esc(asig.codigo)} · ${esc(asig.nombre)} · Sec. ${esc(sec.codigoSeccion)} · ${asig.creditos || 0} UV</li>`;
                }
                lista += '</ul>';
            }

            contenedor.innerHTML = `
                <p class="mb-2">
                    <strong>${esc(estudiante.nombre)} ${esc(estudiante.apellido)}</strong><br>
                    <span class="mono small">${esc(estudiante.numeroCuenta)} · ${esc(estudiante.correo)}</span>
                </p>
                ${lista}
            `;
        }
    } catch (error) {
        console.error(error);
    }
}

async function cargarReportesAdmin() {
    const divDemanda = document.getElementById('reporteDemanda');
    const divCarreras = document.getElementById('reporteCarreras');
    const tablaLlenas = document.getElementById('tablaLlenas');
    if (!divDemanda && !tablaLlenas) return;

    try {
        const res = await peticionApi('/reports/general');
        if (!res.success) { mostrarFalloCarga(cargarReportesAdmin, res.message || 'No se pudo obtener la información.'); return; }

        const { asignaturasMayorDemanda, estudiantesPorCarrera, seccionesLlenas } = res.data;

        if (divDemanda) {
            const maxDem = asignaturasMayorDemanda.length > 0 ? asignaturasMayorDemanda[0].totalMatriculados : 1;
            let html = '<h2 class="tarjeta-titulo mb-3">Asignaturas con mayor demanda</h2>';
            for (let item of asignaturasMayorDemanda) {
                const pct = maxDem > 0 ? Math.round((item.totalMatriculados / maxDem) * 100) : 0;
                html += `
                    <div class="cupo mb-3">
                        <div class="d-flex justify-content-between small">
                            <span>${esc(item.codigo)} · ${esc(item.nombre)}</span>
                            <strong>${item.totalMatriculados}</strong>
                        </div>
                        <div class="progress"><div class="progress-bar" style="width: ${pct}%"></div></div>
                    </div>
                `;
            }
            divDemanda.innerHTML = html;
        }

        if (divCarreras) {
            const maxCar = estudiantesPorCarrera.length > 0 ? estudiantesPorCarrera[0].estudiantesMatriculados : 1;
            let html = '<h2 class="tarjeta-titulo mb-3">Estudiantes matriculados por carrera</h2>';
            if (estudiantesPorCarrera.length === 0) {
                html += '<p class="text-suave small mb-0">Aún no hay matrículas confirmadas.</p>';
            } else {
                for (let item of estudiantesPorCarrera) {
                    const pct = maxCar > 0 ? Math.round((item.estudiantesMatriculados / maxCar) * 100) : 0;
                    html += `
                        <div class="cupo mb-3">
                            <div class="d-flex justify-content-between small">
                                <span>${esc(item.nombre)}</span>
                                <strong>${item.estudiantesMatriculados}</strong>
                            </div>
                            <div class="progress"><div class="progress-bar" style="width: ${pct}%"></div></div>
                        </div>
                    `;
                }
            }
            divCarreras.innerHTML = html;
        }

        if (tablaLlenas) {
            const tbody = tablaLlenas.querySelector('tbody');
            tbody.innerHTML = '';
            if (seccionesLlenas.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center text-suave py-4">No hay secciones llenas actualmente.</td></tr>';
            } else {
                for (let sec of seccionesLlenas) {
                    const asig = sec.asignatura || {};
                    tbody.innerHTML += `
                        <tr>
                            <td class="px-1 px-md-2">
                                <span class="codigo-asig">${esc(asig.codigo)}</span>
                                <div>${esc(asig.nombre)}</div>
                                <div class="d-xl-none d-print-none small text-suave">${esc(sec.docente)} · ${esc(sec.aula)}</div>
                            </td>
                            <td class="px-1 px-md-2">${esc(sec.codigoSeccion)}</td>
                            <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.docente)}</td>
                            <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${esc(sec.aula)}</td>
                            <td class="px-1 px-md-2"><span class="estado estado-error">${sec.cuposOcupados}/${sec.cupoMaximo}</span></td>
                        </tr>
                    `;
                }
            }
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(cargarReportesAdmin);
    }
}

// =========================================================
// Administración de carreras
// =========================================================

async function obtenerCarrerasAdmin() {
    const tabla = document.getElementById('tablaCarreras');
    if (!tabla) return;
    const tbody = tabla.querySelector('tbody');

    try {
        const res = await peticionApi('/careers?todas=true&totales=true');
        if (!res.success) {
            mostrarFalloCarga(obtenerCarrerasAdmin, res.message || 'No se pudo obtener la información.');
            return;
        }
        carrerasCache = res.data;
        tbody.innerHTML = '';

        if (res.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-suave py-4">No hay carreras registradas.</td></tr>';
        }

        for (let c of res.data) {
            const badge = c.activa
                ? '<span class="estado estado-ok">Activa</span>'
                : '<span class="estado estado-neutro">Inactiva</span>';
            const iconoToggle = c.activa ? 'bi-toggle-on text-danger' : 'bi-toggle-off text-success';
            tbody.innerHTML += `
                <tr>
                    <td class="px-1 px-md-2"><span class="codigo-asig">${esc(c.codigo)}</span></td>
                    <td class="px-1 px-md-2">
                        ${esc(c.nombre)}
                        <div class="small text-suave">${esc(c.descripcion || '')}</div>
                        <div class="d-xl-none d-print-none small text-suave">${c.totalAsignaturas} asignaturas · ${c.totalEstudiantes} estudiantes · ${badge}</div>
                    </td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${c.totalAsignaturas}</td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${c.totalEstudiantes}</td>
                    <td class="d-none d-xl-table-cell d-print-table-cell px-1 px-md-2">${badge}</td>
                    <td class="text-nowrap px-1 px-md-2">
                        <a class="btn btn-light py-2" href="asignaturas.html?carrera=${c._id}" aria-label="Ver plan de ${esc(c.codigo)}" title="Ver asignaturas del plan"><i class="bi bi-book"></i></a>
                        <button type="button" class="btn btn-light py-2" data-bs-toggle="modal" data-bs-target="#modalCarrera" aria-label="Editar ${esc(c.codigo)}" onclick="editarCarrera('${c._id}')"><i class="bi bi-pencil"></i></button>
                        <button type="button" class="btn btn-light py-2" data-bs-toggle="modal" data-bs-target="#modalEstado" aria-label="${c.activa ? 'Desactivar' : 'Activar'} ${esc(c.codigo)}" onclick="prepararEstadoCarrera('${c._id}', ${!c.activa})"><i class="bi ${iconoToggle}"></i></button>
                    </td>
                </tr>
            `;
        }
    } catch (error) {
        console.error(error);
        mostrarFalloCarga(obtenerCarrerasAdmin);
    }
}

function limpiarFormularioCarrera() {
    idGlobal = null;
    isEdit = false;
    document.getElementById('formCarrera')?.reset();
    const titulo = document.getElementById('tituloCarrera');
    if (titulo) titulo.textContent = 'Nueva carrera';
    mostrarAlerta('carreraError', '');
}

function editarCarrera(id) {
    idGlobal = id;
    isEdit = true;
    mostrarAlerta('carreraError', '');
    const titulo = document.getElementById('tituloCarrera');
    if (titulo) titulo.textContent = 'Editar carrera';
    const c = (carrerasCache || []).find((x) => String(x._id) === String(id));
    if (!c) return;
    document.getElementById('codigoCarrera').value = c.codigo;
    document.getElementById('nombreCarrera').value = c.nombre;
    document.getElementById('descripcionCarrera').value = c.descripcion || '';
}

function prepararEstadoCarrera(id, nuevoEstado) {
    idGlobal = id;
    estadoGlobal = nuevoEstado;
    const texto = document.getElementById('textoEstadoCarrera');
    if (texto) {
        texto.textContent = nuevoEstado
            ? '¿Deseas activar esta carrera? Volverá a aparecer en el formulario de registro.'
            : '¿Deseas desactivar esta carrera? Dejará de aparecer en el registro de nuevos estudiantes. Sus estudiantes y asignaturas se conservan.';
    }
}

function inicializarCarrerasAdmin() {
    obtenerCarrerasAdmin();

    document.querySelector('[data-bs-target="#modalCarrera"]:not([onclick])')?.addEventListener('click', limpiarFormularioCarrera);

    document.getElementById('formCarrera')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        mostrarAlerta('carreraError', '');
        const body = {
            codigo: document.getElementById('codigoCarrera').value.trim().toUpperCase(),
            nombre: document.getElementById('nombreCarrera').value.trim(),
            descripcion: document.getElementById('descripcionCarrera').value.trim()
        };
        try {
            const res = await peticionApi(isEdit ? `/careers/${idGlobal}` : '/careers', isEdit ? 'PUT' : 'POST', body);
            if (res.success === true) {
                cerrarModalBootstrap('modalCarrera');
                notificar(res.message || 'Carrera guardada', 'ok');
                limpiarFormularioCarrera();
                obtenerCarrerasAdmin();
            } else {
                mostrarAlerta('carreraError', res.message || 'No se pudo guardar la carrera');
            }
        } catch (error) {
            console.error(error);
            mostrarAlerta('carreraError', 'Error de comunicación con la API.');
        }
    });

    document.getElementById('btnCambiarEstado')?.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            const res = await peticionApi(`/careers/${idGlobal}/status`, 'PATCH', { activa: estadoGlobal });
            cerrarModalBootstrap('modalEstado');
            if (res.success === true) {
                notificar(res.message, 'ok');
                obtenerCarrerasAdmin();
            } else {
                notificar(res.message || 'No se pudo cambiar el estado');
            }
        } catch (error) {
            console.error(error);
            cerrarModalBootstrap('modalEstado');
            notificar('Error de comunicación con el servidor. Inténtalo de nuevo.');
        }
    });
}

// =========================================================
// Inicialización automática según la pantalla actual
// =========================================================

limpiarDatosDeEjemplo();

document.addEventListener('DOMContentLoaded', async () => {
    const permitido = await inicializarLayoutPrivado();
    if (!permitido) return;

    inicializarLogin();
    inicializarRegistro();

    // Eventos de Estudiante
    const ruta = window.location.pathname.replace(/\\/g, '/');
    if (ruta.endsWith('/estudiante/panel.html')) {
        cargarPanelEstudiante();
    }

    if (document.getElementById('formFiltros')) {
        cargarOfertaAcademica();
        document.getElementById('formFiltros').addEventListener('submit', (e) => {
            e.preventDefault();
            cargarOfertaAcademica();
        });
    }

    if (document.getElementById('tablaSeleccion')) {
        cargarSeleccionProvisional();
        const btnQuitar = document.getElementById('btnQuitar');
        if (btnQuitar) {
            btnQuitar.addEventListener('click', (e) => {
                e.preventDefault();
                confirmarQuitarSeleccion();
            });
        }
    }

    if (document.getElementById('tablaConfirmar')) {
        cargarConfirmacionMatricula();
    }

    if (document.getElementById('tablaMatricula')) {
        cargarMiMatricula();
        const formRetiro = document.getElementById('formRetiro');
        if (formRetiro) {
            formRetiro.addEventListener('submit', async (e) => {
                e.preventDefault();
                const motivo = document.getElementById('motivo').value;
                try {
                    const res = await peticionApi(`/enrollments/${idGlobal}/withdraw`, 'POST', {
                        seccionId: idSecundarioGlobal,
                        motivo
                    });
                    if (res.success === true) {
                        cerrarModalBootstrap('modalRetiro');
                        formRetiro.reset();
                        notificar('Asignatura retirada. Tu comprobante ya refleja el cambio.', 'ok');
                        cargarMiMatricula();
                    } else {
                        mostrarAlerta('retiroError', res.message || 'No se pudo retirar la asignatura');
                    }
                } catch (error) {
                    console.error(error);
                    mostrarAlerta('retiroError', 'Error de conexión con la API.');
                }
            });
        }
    }

    if (document.getElementById('tablaComprobante')) {
        cargarComprobante();
    }

    if (document.getElementById('listaMovimientos') || document.getElementById('tablaHistorial')) {
        cargarHistorialEstudiante();
    }

    if (document.getElementById('formPerfil')) {
        cargarPerfilEstudiante();
    }

    // Eventos de Administrador
    if (ruta.endsWith('/admin/panel.html')) {
        cargarPanelAdmin();
    }

    if (document.getElementById('tablaAsignaturas')) {
        obtenerAsignaturasAdmin();

        const btnNuevaAsig = document.querySelector('[data-bs-target="#modalAsignatura"]');
        if (btnNuevaAsig) {
            btnNuevaAsig.addEventListener('click', limpiarFormularioAsignatura);
        }

        const buscadorAsig = document.getElementById('buscarAsignatura');
        if (buscadorAsig) {
            buscadorAsig.addEventListener('input', obtenerAsignaturasAdmin);
        }
        document.getElementById('filtroCarreraAsig')?.addEventListener('change', obtenerAsignaturasAdmin);

        // Agregar o quitar carreras (planes) en el formulario
        document.getElementById('btnAgregarPlan')?.addEventListener('click', () => {
            document.getElementById('planesAsignatura').insertAdjacentHTML('beforeend', filaPlanHtml());
        });
        document.getElementById('planesAsignatura')?.addEventListener('click', (e) => {
            const boton = e.target.closest('.btn-quitar-plan');
            if (!boton) return;
            const filas = document.querySelectorAll('#planesAsignatura .fila-plan');
            if (filas.length > 1) {
                boton.closest('.fila-plan').remove();
            } else {
                mostrarAlerta('asignaturaError', 'La asignatura debe pertenecer al menos a una carrera.');
            }
        });

        const formAsig = document.getElementById('formAsignatura');
        if (formAsig) {
            formAsig.addEventListener('submit', async (e) => {
                e.preventDefault();
                mostrarAlerta('asignaturaError', '');

                const body = {
                    codigo: document.getElementById('codigo').value,
                    nombre: document.getElementById('nombre').value,
                    creditos: Number(document.getElementById('uv').value),
                    descripcion: document.getElementById('descripcion').value,
                    planes: leerPlanesFormulario()
                };

                const endpoint = isEdit ? `/subjects/${idGlobal}` : '/subjects';
                const metodo = isEdit ? 'PUT' : 'POST';

                try {
                    const res = await peticionApi(endpoint, metodo, body);
                    if (res.success === true) {
                        cerrarModalBootstrap('modalAsignatura');
                        limpiarFormularioAsignatura();
                        obtenerAsignaturasAdmin();
                    } else {
                        mostrarAlerta('asignaturaError', res.message || 'Error al guardar asignatura');
                    }
                } catch (error) {
                    console.error(error);
                    mostrarAlerta('asignaturaError', 'Error de comunicación con la API.');
                }
            });
        }

        const btnEstadoAsig = document.getElementById('btnCambiarEstado');
        if (btnEstadoAsig) {
            btnEstadoAsig.addEventListener('click', async (e) => {
                e.preventDefault();
                try {
                    const res = await peticionApi(`/subjects/${idGlobal}/status`, 'PATCH', { activa: estadoGlobal });
                    cerrarModalBootstrap('modalEstado');
                    if (res.success === true) {
                        obtenerAsignaturasAdmin();
                    } else {
                        notificar(res.message || 'No se pudo cambiar el estado');
                    }
                } catch (error) {
                    console.error(error);
                    cerrarModalBootstrap('modalEstado');
                    notificar('Error de comunicación con el servidor. Inténtalo de nuevo.');
                }
            });
        }
    }

    if (document.getElementById('tablaSecciones')) {
        obtenerSeccionesAdmin();

        const btnNuevaSec = document.querySelector('[data-bs-target="#modalSeccion"]');
        if (btnNuevaSec) {
            btnNuevaSec.addEventListener('click', limpiarFormularioSeccion);
        }

        const buscadorSec = document.getElementById('buscarSeccion');
        if (buscadorSec) {
            buscadorSec.addEventListener('input', obtenerSeccionesAdmin);
        }
        document.getElementById('filtroCarreraSec')?.addEventListener('change', obtenerSeccionesAdmin);

        const formSec = document.getElementById('formSeccion');
        if (formSec) {
            formSec.addEventListener('submit', async (e) => {
                e.preventDefault();
                mostrarAlerta('seccionError', '');

                const mapaDias = [
                    { id: 'diaLu', dia: 'Lu' },
                    { id: 'diaMa', dia: 'Ma' },
                    { id: 'diaMi', dia: 'Mi' },
                    { id: 'diaJu', dia: 'Ju' },
                    { id: 'diaVi', dia: 'Vi' },
                    { id: 'diaSa', dia: 'Sa' }
                ];

                const horaInicio = document.getElementById('inicio').value;
                const horaFin = document.getElementById('fin').value;
                const horario = [];

                for (let item of mapaDias) {
                    if (document.getElementById(item.id)?.checked) {
                        horario.push({ dia: item.dia, horaInicio, horaFin });
                    }
                }

                const body = {
                    asignaturaId: document.getElementById('asignatura').value,
                    codigoSeccion: document.getElementById('seccion').value,
                    docente: document.getElementById('docente').value,
                    aula: document.getElementById('aula').value,
                    cupoMaximo: Number(document.getElementById('cupo').value),
                    horario
                };

                const endpoint = isEdit ? `/sections/${idGlobal}` : '/sections';
                const metodo = isEdit ? 'PUT' : 'POST';

                try {
                    const res = await peticionApi(endpoint, metodo, body);
                    if (res.success === true) {
                        cerrarModalBootstrap('modalSeccion');
                        limpiarFormularioSeccion();
                        obtenerSeccionesAdmin();
                    } else {
                        mostrarAlerta('seccionError', res.message || 'Error al guardar sección');
                    }
                } catch (error) {
                    console.error(error);
                    mostrarAlerta('seccionError', 'Error de comunicación con la API.');
                }
            });
        }

        const btnEstadoSec = document.getElementById('btnCambiarEstado');
        if (btnEstadoSec) {
            btnEstadoSec.addEventListener('click', async (e) => {
                e.preventDefault();
                try {
                    const res = await peticionApi(`/sections/${idGlobal}/status`, 'PATCH', { activa: estadoGlobal });
                    cerrarModalBootstrap('modalEstado');
                    if (res.success === true) {
                        obtenerSeccionesAdmin();
                    } else {
                        notificar(res.message || 'No se pudo cambiar el estado');
                    }
                } catch (error) {
                    console.error(error);
                    cerrarModalBootstrap('modalEstado');
                    notificar('Error de comunicación con el servidor. Inténtalo de nuevo.');
               }
            });
        }
    }

    if (document.getElementById('formPeriodo')) {
        cargarPeriodoAdmin();
        const btnCerrarPeriodo = document.getElementById('btnCerrarPeriodo');
        if (btnCerrarPeriodo) {
            btnCerrarPeriodo.addEventListener('click', async (e) => {
                e.preventDefault();
                try {
                    const res = await peticionApi(`/periods/${idGlobal}/status`, 'PATCH', { estado: estadoGlobal });
                    cerrarModalBootstrap('modalPeriodo');
                    if (res.success === true) {
                        cargarPeriodoAdmin();
                        inicializarLayoutPrivado();
                    } else {
                        notificar(res.message || 'No se pudo cambiar el estado del período');
                    }
                } catch (error) {
                    console.error(error);
                    cerrarModalBootstrap('modalPeriodo');
                    notificar('Error de comunicación con el servidor. Inténtalo de nuevo.');
                }
            });
        }
    }

    if (document.getElementById('tablaEstudiantes')) {
        obtenerEstudiantesAdmin();
        const buscadorEst = document.getElementById('buscarEstudiante');
        if (buscadorEst) {
            buscadorEst.addEventListener('input', obtenerEstudiantesAdmin);
        }
        document.getElementById('filtroCarreraEst')?.addEventListener('change', obtenerEstudiantesAdmin);
    }

    if (document.getElementById('tablaCarreras')) {
        inicializarCarrerasAdmin();
    }

    if (document.getElementById('reporteDemanda') || document.getElementById('tablaLlenas')) {
        cargarReportesAdmin();
    }
});
