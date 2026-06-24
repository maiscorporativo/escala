const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const EventoColaborador = sequelize.define('EventoColaborador', {
  evento_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'eventos',
      key: 'id',
    },
  },
  colaborador_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'colaboradores',
      key: 'id',
    },
  },
  status_confirmacao: {
    type: DataTypes.STRING,
    defaultValue: 'Pendente', // 'Pendente', 'Aceito', 'Recusado'
  },
}, {
  tableName: 'evento_colaboradores',
  timestamps: true,
  createdAt: 'criado_em',
  updatedAt: false,
});

module.exports = EventoColaborador;
