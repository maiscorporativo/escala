const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Recurso = sequelize.define('Recurso', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tipo: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  descricao: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'Disponível',
  },
}, {
  tableName: 'recursos',
});

module.exports = Recurso;
