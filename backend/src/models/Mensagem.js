const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Mensagem = sequelize.define('Mensagem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  remetente_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  remetente_tipo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['gestor', 'colaborador']]
    }
  },
  destinatario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  destinatario_tipo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['gestor', 'colaborador']]
    }
  },
  texto: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  lido: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: 'mensagens',
  // Since messages table doesn't have an updatedAt in SQL, let's configure Sequelize to only manage criado_em (createdAt) or disable timestamps completely and map only createdAt.
  // Actually, in config/db.js we set define timestamps = true. We can override here to define only createdAt:
  timestamps: true,
  createdAt: 'criado_em',
  updatedAt: false,
});

module.exports = Mensagem;
