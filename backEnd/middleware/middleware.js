const Usuario = require('../models/usuarios');

const verificarApiKey = (req, res, next) => {
    const apiKey = req.header('x-api-key');

    if (!apiKey) {
        return res.status(401).json({
            success: false,
            message: 'API key no proporcionada'
        });
    }

    if (apiKey !== process.env.API_KEY) {
        return res.status(401).json({
            success: false,
            message: 'API key invalida'
        });
    }

    next();
};

const verificarUsuario = async (req, res, next) => {
    try {
        const usuarioId = req.header('x-user-id');

        if (!usuarioId) {
            return res.status(401).json({
                success: false,
                message: 'Sesión no iniciada'
            });
        }

        const usuario = await Usuario.findById(usuarioId).select('-passwordHash');
        if (!usuario || usuario.activo === false) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no válido o inactivo'
            });
        }

        req.usuario = usuario;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Sesión inválida'
        });
    }
};

const verificarAdmin = (req, res, next) => {
    if (!req.usuario || req.usuario.rol !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Acceso denegado: se requiere rol administrador'
        });
    }

    next();
};

module.exports = {
    verificarApiKey,
    verificarUsuario,
    verificarAdmin
};
