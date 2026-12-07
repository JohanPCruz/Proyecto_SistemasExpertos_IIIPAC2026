const bcrypt = require('bcrypt');
const Usuario = require('../models/usuarios');
const Carrera = require('../models/Carrera');
const { crearError } = require('./service.helpers');

const registrarEstudiante = async (datos) => {
    const nombre = (datos.nombre || '').trim();
    const apellido = (datos.apellido || '').trim();
    const correo = (datos.correo || '').trim().toLowerCase();
    const numeroCuenta = (datos.numeroCuenta || '').trim();
    const carreraId = datos.carreraId;
    const password = datos.password || '';

    if (!nombre || !apellido || !correo || !numeroCuenta || !carreraId || !password) {
        throw crearError('Todos los campos obligatorios deben completarse', 400);
    }
   
    const soloLetras = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,60}$/;
    if (!soloLetras.test(nombre) || !soloLetras.test(apellido)) {
        throw crearError('Nombres y apellidos solo pueden contener letras y espacios (mínimo 2 caracteres)', 400);
    }

    if (!/^[^\s@]+@unah\.hn$/.test(correo)) {
        throw crearError('El correo debe ser institucional (@unah.hn)', 400);
    }

    if (!/^\d{11}$/.test(numeroCuenta)) {
        throw crearError('El número de cuenta debe tener 11 dígitos', 400);
    }

    if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
        throw crearError('La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número', 400);
    }    

    const existenteCorreo = await Usuario.findOne({ correo: correo });
    if (existenteCorreo) {
        throw crearError('Ya existe una cuenta registrada con ese correo institucional', 409);
    }

    const existenteCuenta = await Usuario.findOne({ numeroCuenta: numeroCuenta });
    if (existenteCuenta) {
        throw crearError('Ya existe una cuenta registrada con ese número de cuenta', 409);
    }

    const carrera = await Carrera.findById(carreraId);
    if (!carrera || carrera.activa === false) {
        throw crearError('La carrera seleccionada no existe o no está activa', 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const nuevoUsuario = await Usuario.create({
        nombre,
        apellido,
        correo,
        numeroCuenta,
        passwordHash,
        carreraId,
        rol: 'estudiante',
        activo: true
    });

    const usuarioCreado = await Usuario.findById(nuevoUsuario._id)
        .select('-passwordHash')
        .populate('carreraId', 'nombre codigo');

    return usuarioCreado;
};

const iniciarSesion = async (identificador, password, rolEsperado = null) => {
    const valorCorreo = (identificador || '').trim().toLowerCase();
    const valorCuenta = (identificador || '').trim();

    if (!valorCuenta || !password) {
        throw crearError('Debes ingresar tu usuario y contraseña', 400);
    }

    const usuario = await Usuario.findOne({
        $or: [{ correo: valorCorreo }, { numeroCuenta: valorCuenta }]
    }).populate('carreraId', 'nombre codigo');

    if (!usuario) {
        throw crearError('Credenciales incorrectas', 401);
    }

    if (usuario.activo === false) {
        throw crearError('La cuenta se encuentra inactiva', 403);
    }

    if (rolEsperado && usuario.rol !== rolEsperado) {
        throw crearError('El usuario no corresponde al tipo de acceso seleccionado', 403);
    }

    const passwordValida = await bcrypt.compare(password, usuario.passwordHash);
    if (!passwordValida) {
        throw crearError('Credenciales incorrectas', 401);
    }

    const usuarioLimpio = await Usuario.findById(usuario._id)
        .select('-passwordHash')
        .populate('carreraId', 'nombre codigo');

    return usuarioLimpio;
};

const obtenerUsuarioActual = async (usuarioId) => {
    const usuario = await Usuario.findById(usuarioId)
        .select('-passwordHash')
        .populate('carreraId', 'nombre codigo');

    if (!usuario) {
        throw crearError('Usuario no encontrado', 404);
    }

    return usuario;
};

const cambiarContrasena = async (usuarioId, passwordActual, passwordNueva) => {
    if (!passwordActual || !passwordNueva || !/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(passwordNueva)) {
        throw crearError('La nueva contraseña debe tener mínimo 8 caracteres, una mayúscula y un número', 400);
    }

    const usuario = await Usuario.findById(usuarioId);
    if (!usuario) {
        throw crearError('Usuario no encontrado', 404);
    }

    const coincide = await bcrypt.compare(passwordActual, usuario.passwordHash);
    if (!coincide) {
        throw crearError('La contraseña actual es incorrecta', 401);
    }

    usuario.passwordHash = await bcrypt.hash(passwordNueva, 10);
    await usuario.save();

    return { actualizado: true };
};

module.exports = {
    registrarEstudiante,
    iniciarSesion,
    obtenerUsuarioActual,
    cambiarContrasena
};
