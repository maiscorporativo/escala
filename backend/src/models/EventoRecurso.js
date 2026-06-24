const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const EventoRecurso = sequelize.define('EventoRecurso', {
  evento_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'eventos',
      key: 'id',
    },
  },
  recurso_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'recursos',
      key: 'id',
    },
  },
}, {
  tableName: 'evento_recursos',
  timestamps: true,
  createdAt: 'criado_em',
  updatedAt: false,
});

module.exports = EventoRecurso;
