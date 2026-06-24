const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const managerRoutes = require('./routes/managerRoutes');
const collaboratorRoutes = require('./routes/collaboratorRoutes');
const eventRoutes = require('./routes/eventRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const requestRoutes = require('./routes/requestRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/gestores', managerRoutes);
app.use('/api/colaboradores', collaboratorRoutes);
app.use('/api/eventos', eventRoutes);
app.use('/api/recursos', resourceRoutes);
app.use('/api/solicitacoes', requestRoutes);
app.use('/api/mensagens', messageRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', date: new Date() });
});

// Fallback error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

module.exports = app;
