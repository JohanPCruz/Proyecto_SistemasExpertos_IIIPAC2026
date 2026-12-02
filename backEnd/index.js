const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500']
}));

app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch((error) => console.error('Error conectando a MongoDB:', error));

app.get('/api/itsAlive', (req, res) => {
    res.json({
        success: true,
        message: 'Servidor funcionando'
    });
});

// Aquí van las rutas del proyecto de matrícula
// app.use('/api/auth', require('./routes/auth.route'));
// app.use('/api/subjects', require('./routes/subject.route'));
// app.use('/api/sections', require('./routes/section.route'));
// app.use('/api/enrollments', require('./routes/enrollment.route'));

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});