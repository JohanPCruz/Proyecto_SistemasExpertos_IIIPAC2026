const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

const conectarDB = require('./config/database');
const { verificarApiKey } = require('./middleware/middleware');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: [
        'http://localhost:5500',
        'http://127.0.0.1:5500',
        'http://localhost:3000',
        'http://127.0.0.1:3000'
    ]
}));

app.use(express.json());

conectarDB();

app.get('/api/itsAlive', (req, res) => {
    res.json({
        success: true,
        message: 'Servidor funcionando'
    });
});

app.use('/api', verificarApiKey);
app.use('/api/auth', require('./routes/auth.route'));
app.use('/api/careers', require('./routes/career.route'));
app.use('/api/periods', require('./routes/period.route'));
app.use('/api/subjects', require('./routes/subject.route'));
app.use('/api/sections', require('./routes/section.route'));
app.use('/api/enrollments', require('./routes/enrollment.route'));
app.use('/api/users', require('./routes/user.route'));
app.use('/api/reports', require('./routes/report.route'));

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
