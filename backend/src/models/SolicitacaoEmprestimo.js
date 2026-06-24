const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const SolicitacaoEmprestimo = sequelize.define('SolicitacaoEmprestimo', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  evento_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'eventos',
      key: 'id',
    },
  },
  colaborador_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'colaboradores',
      key: 'id',
    },
  },
  gestor_solicitante_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'gestores',
      key: 'id',
    },
  },
  gestor_dono_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'gestores',
      key: 'id',
    },
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'Pendente',
  },
  observacao: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'solicitacoes_emprestimo',
});

module.exports = SolicitacaoEmprestimo;
