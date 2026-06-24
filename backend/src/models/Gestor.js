const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Gestor = sequelize.define('Gestor', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  whatsapp: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  senha_hash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'gestores',
});

module.exports = Gestor;
