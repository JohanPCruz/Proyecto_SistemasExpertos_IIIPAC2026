const mongoose = require('mongoose');

const matriculaSchema = new mongoose.Schema({
    codigoMatricula: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    estudianteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'usuarios',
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
    totalCreditos: {
        type: Number,
        default: 0
    },
    estado: {
        type: String,
        enum: ['confirmada', 'cancelada'],
        default: 'confirmada'
    },
    fechaConfirmacion: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

matriculaSchema.index({ estudianteId: 1, periodoId: 1 }, { unique: true });

module.exports = mongoose.model('Matriculas', codigoMatriculaSchema);