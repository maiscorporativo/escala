const app = require('./app');
const { sequelize, Gestor } = require('./models');
const mysql = require('mysql2/promise');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // 1. Ensure the MySQL database exists
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || 3306;
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASS || '';
  const dbName = process.env.DB_NAME || 'escala_db';

  try {
    const connection = await mysql.createConnection({ host, port, user, password });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.end();
    console.log(`[MySQL] Banco de dados "${dbName}" verificado/criado.`);
  } catch (err) {
    console.warn(`[MySQL] Não foi possível verificar/criar banco: ${err.message}`);
  }

  // 2. Connect and Sync
  try {
    await sequelize.authenticate();
    console.log('Conexão com o MySQL via Sequelize bem-sucedida!');
    process.env.DB_OFFLINE = 'false';

    // Synchronize models (creates tables if they don't exist)
    await sequelize.sync({ force: false });
    console.log('Modelos do Sequelize sincronizados com o banco de dados MySQL local!');

    // Seed master user
    const [master, created] = await Gestor.findOrCreate({
      where: { email: 'paulo.cardoso@maiscorporativo.tur.br' },
      defaults: {
        nome: 'Paulo Cardoso',
        whatsapp: '+5518997170772',
        // Hash for 'senha123'
        senha_hash: '$2b$10$7v.GzW7wzP1tY.rR2l2lIu.i.R.V7C0gP7Uly1lX4j5h/0m3XqK2G'
      }
    });
    if (created) {
      console.log('✅ Usuário Master criado com sucesso no banco de dados!');
    }
  } catch (error) {
    console.error('Erro ao conectar ao banco de dados MySQL:', error.message);
    process.env.DB_OFFLINE = 'true';
    console.log('Aviso: O servidor backend continuará rodando na porta ' + PORT + ' em modo de demonstração (mock).');
  }

  app.listen(PORT, () => {
    console.log(`Servidor rodando no endereço: http://localhost:${PORT}`);
  });
};

startServer();
