const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Colaborador = sequelize.define('Colaborador', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  gestor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'gestores',
      key: 'id',
    },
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
  status: {
    type: DataTypes.STRING,
    defaultValue: 'Ativo',
  },
}, {
  tableName: 'colaboradores',
});

module.exports = Colaborador;
