const mongoose = require('mongoose');

const historialmatriculaSchema = new mongoose.Schema({
    matriculaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Matriculas',
        required: true
    },
    estudianteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'usuarios',
        required: true
    },
    seccionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Secciones',
        required: true
    },
    accion: {
        type: String,
        enum: ['matricular', 'retirar'],
        required: true
    },
    motivo: {
        type: String,
        default: ''
    },
    realizadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'usuarios',
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Hist-matr_retiros', historialmatriculaSchema);