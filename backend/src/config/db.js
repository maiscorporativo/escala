const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'escala_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      timestamps: true,
      createdAt: 'criado_em',
      updatedAt: 'atualizado_em',
    },
    timezone: '-03:00', // Brazil/Sao_Paulo offset
  }
);

module.exports = sequelize;
