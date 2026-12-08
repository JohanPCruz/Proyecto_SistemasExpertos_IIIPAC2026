const mongoose = require('mongoose');

// Una asignatura puede pertenecer al plan de varias carreras (por ejemplo, Sociología).
// Cada carrera la ubica en su propio período y le puede exigir requisitos distintos.
const planSchema = new mongoose.Schema({
    carreraId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Carrera',
        required: true
    },
    periodo: {
        type: Number,
        required: true,
        min: 1,
        max: 20
    },
    prerrequisitos: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Asignaturas'
    }]
}, { _id: false });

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
        min: 1,
        max: 10
    },
    descripcion: {
        type: String,
        default: ''
    },
    planes: {
        type: [planSchema],
        validate: {
            validator: (planes) => Array.isArray(planes) && planes.length > 0,
            message: 'La asignatura debe pertenecer al menos a una carrera'
        }
    },
    activa: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

asignaturaSchema.index({ 'planes.carreraId': 1 });

module.exports = mongoose.model('Asignaturas', asignaturaSchema);
