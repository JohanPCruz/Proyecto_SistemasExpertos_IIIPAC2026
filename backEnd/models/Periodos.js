const mongoose = require('mongoose');

const periodoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    fechaInicio: {
        type: Date,
        required: true
    },
    fechaFin: {
        type: Date,
        required: true
    },
    inicioMatricula: {
        type: Date,
        required: true
    },
    finMatricula: {
        type: Date,
        required: true
    },
    limiteRetiro: {
        type: Date,
        required: true
    },
    maxCreditos: {
        type: Number,
        default: 18,
        min: 1
    },
    estado: {
        type: String,
        enum: ['abierto', 'cerrado'],
        default: 'abierto'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Periodos', periodoSchema);