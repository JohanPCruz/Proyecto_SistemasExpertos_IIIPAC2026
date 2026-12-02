const mongoose = require('mongoose');

const matriculaSchema = new mongoose.Schema({
    codigoMatricula: {
        type: String,
        unique: true,
        sparse: true,
        trim: true
    },
    estudianteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuarios',
        required: true
    },
    periodoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Periodos',
        required: true
    },
    secciones: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Secciones'
    }],
    seccionesSeleccionadas: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Secciones'
    }],
    seccionesRetiradas: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Secciones'
    }],
    totalCreditos: {
        type: Number,
        default: 0
    },
    estado: {
        type: String,
        enum: ['provisional', 'confirmada', 'modificada', 'cancelada'],
        default: 'confirmada'
    },
    fechaConfirmacion: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

matriculaSchema.index({ estudianteId: 1, periodoId: 1 }, { unique: true });

module.exports = mongoose.model('Matriculas', matriculaSchema);
