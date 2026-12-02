const mongoose = require('mongoose');

const horarioSchema = new mongoose.Schema({
    dia: {
        type: String,
        required: true,
        trim: true
    },
    horaInicio: {
        type: String,
        required: true,
        trim: true
    },
    horaFin: {
        type: String,
        required: true,
        trim: true
    }
}, { _id: false });

const seccionSchema = new mongoose.Schema({
    asignaturaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Asignaturas',
        required: true
    },
    periodoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Periodos',
        required: true
    },
    codigoSeccion: {
        type: String,
        required: true,
        trim: true
    },
    docente: {
        type: String,
        required: true,
        trim: true
    },
    horario: {
        type: [horarioSchema],
        required: true
    },
    aula: {
        type: String,
        required: true,
        trim: true
    },
    cupoMaximo: {
        type: Number,
        required: true,
        min: 1
    },
    cuposOcupados: {
        type: Number,
        default: 0,
        min: 0
    },
    activa: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Secciones', seccionSchema);
