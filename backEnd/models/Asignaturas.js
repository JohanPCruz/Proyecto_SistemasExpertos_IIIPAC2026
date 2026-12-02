const mongoose = require('mongoose');

const asignaturaSchema = new mongoose.Schema({
    codigo: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    creditos: {
        type: Number,
        required: true,
        min: 1
    },
    descripcion: {
        type: String,
        default: ''
    },
    prerrequisitos: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Asignaturas'
    }],
    carreraId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Carrera',
        required: true
    },
    activa: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Asignaturas', asignaturaSchema);