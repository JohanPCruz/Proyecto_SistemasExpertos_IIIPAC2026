const authService = require('../services/auth.service');

const registrar = async (req, res) => {
    try {
        const usuario = await authService.registrarEstudiante(req.body);

        res.status(201).json({
            success: true,
            message: 'Cuenta creada correctamente',
            data: usuario
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al registrar estudiante'
        });
    }
};

const login = async (req, res) => {
    try {
        const { identificador, password, rol } = req.body;
        const usuario = await authService.iniciarSesion(identificador, password, rol);

        res.status(200).json({
            success: true,
            message: 'Inicio de sesión exitoso',
            data: usuario
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al iniciar sesión'
        });
    }
};

const obtenerUsuarioSesion = async (req, res) => {
    try {
        const usuario = await authService.obtenerUsuarioActual(req.usuario._id);

        res.status(200).json({
            success: true,
            data: usuario
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al consultar la sesión'
        });
    }
};

const cambiarContrasena = async (req, res) => {
    try {
        const { passwordActual, passwordNueva } = req.body;
        const resultado = await authService.cambiarContrasena(
            req.usuario._id,
            passwordActual,
            passwordNueva
        );

        res.status(200).json({
            success: true,
            message: 'Contraseña actualizada correctamente',
            data: resultado
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Error al actualizar la contraseña'
        });
    }
};

module.exports = {
    registrar,
    login,
    obtenerUsuarioSesion,
    cambiarContrasena
};
