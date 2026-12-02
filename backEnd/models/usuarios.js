const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    apellido: {
        type: String,
        required: true,
        trim: true
    },
    correo: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    numeroCuenta: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    passwordHash: {
        type: String,
        required: true
    },
    carreraId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Carrera',
        required: function () {
            return this.rol === 'estudiante';
        }
    },
    rol: {
        type: String,
        enum: ['estudiante', 'admin'],
        default: 'estudiante'
    },
    activo: {
        type: Boolean,
        default: true
    },
    telefono: {
        type: String,
        default: '',
        trim: true
    },
    correoPersonal: {
        type: String,
        default: '',
        lowercase: true,
        trim: true
    },
    asignaturasAprobadas: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Asignaturas'
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('Usuarios', usuarioSchema);