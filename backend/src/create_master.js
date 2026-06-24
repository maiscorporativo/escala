const { Gestor } = require('./models');

const createMasterUser = async () => {
  try {
    const [user, created] = await Gestor.findOrCreate({
      where: { email: 'paulo.cardoso@maiscorporativo.tur.br' },
      defaults: {
        nome: 'Paulo Cardoso',
        whatsapp: '+5518997170772',
        // Hash for 'senha123'
        senha_hash: '$2b$10$7v.GzW7wzP1tY.rR2l2lIu.i.R.V7C0gP7Uly1lX4j5h/0m3XqK2G'
      }
    });

    if (created) {
      console.log('✅ Usuário Master criado com sucesso!');
      console.log('E-mail: paulo.cardoso@maiscorporativo.tur.br');
      console.log('Senha padrão: senha123');
    } else {
      console.log('⚠️ O usuário paulo.cardoso@maiscorporativo.tur.br já existe no banco de dados.');
    }
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar o usuário master:', error.message);
    process.exit(1);
  }
};

createMasterUser();
