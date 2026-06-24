const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Afastamento = sequelize.define('Afastamento', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  colaborador_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'colaboradores',
      key: 'id',
    },
  },
  data_inicio: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  data_fim: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  motivo: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'afastamentos',
});

module.exports = Afastamento;
