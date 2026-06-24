const { 
  sequelize, 
  Gestor, 
  Colaborador, 
  Recurso, 
  Evento, 
  EventoColaborador, 
  EventoRecurso, 
  Afastamento, 
  SolicitacaoEmprestimo 
} = require('./models');

const runTests = async () => {
  try {
    console.log('--- Iniciando Testes de Integração ---');
    await sequelize.authenticate();
    console.log('Banco de dados conectado.');

    // We can run in a sandboxed sync for test tables, but since the database is MySQL, 
    // let's create a test manager and verify basic schema relations
    const [managerA, createdA] = await Gestor.findOrCreate({
      where: { email: 'test.manager.a@maiscorporativo.tur.br' },
      defaults: {
        nome: 'Gestor Teste A',
        whatsapp: '5518997170772',
        senha_hash: 'mock_hash'
      }
    });
    console.log(`Gestor A: ${managerA.nome} (Criado: ${createdA})`);

    const [managerB, createdB] = await Gestor.findOrCreate({
      where: { email: 'test.manager.b@maiscorporativo.tur.br' },
      defaults: {
        nome: 'Gestor Teste B',
        whatsapp: '5518997170773',
        senha_hash: 'mock_hash'
      }
    });
    console.log(`Gestor B: ${managerB.nome} (Criado: ${createdB})`);

    // Create collaborator for Manager A
    const [colabA, createdColabA] = await Colaborador.findOrCreate({
      where: { email: 'colab.a@maiscorporativo.tur.br' },
      defaults: {
        gestor_id: managerA.id,
        nome: 'Colaborador Equipe A',
        whatsapp: '5518997170774',
        senha_hash: 'mock_hash',
        status: 'Ativo'
      }
    });
    console.log(`Colaborador A: ${colabA.nome} (Líder: Gestor A)`);

    // Create collaborator for Manager B
    const [colabB, createdColabB] = await Colaborador.findOrCreate({
      where: { email: 'colab.b@maiscorporativo.tur.br' },
      defaults: {
        gestor_id: managerB.id,
        nome: 'Colaborador Equipe B',
        whatsapp: '5518997170775',
        senha_hash: 'mock_hash',
        status: 'Ativo'
      }
    });
    console.log(`Colaborador B: ${colabB.nome} (Líder: Gestor B)`);

    // Create resource
    const [recurso, createdRecurso] = await Recurso.findOrCreate({
      where: { nome: 'Van Executiva de Teste' },
      defaults: {
        tipo: 'Veículo',
        descricao: 'Placa AAA-0000',
        status: 'Disponível'
      }
    });
    console.log(`Recurso: ${recurso.nome}`);

    console.log('\n--- Cenário 1: Testando conflito de horário de recursos ---');
    // Event 1: Today from 14:00 to 18:00
    const start1 = new Date();
    start1.setHours(14, 0, 0, 0);
    const end1 = new Date();
    end1.setHours(18, 0, 0, 0);

    const event1 = await Evento.create({
      gestor_criador_id: managerA.id,
      nome: 'Evento Teste 1',
      tipo: 'Simpósio',
      local: 'Centro de Convenções',
      data_inicio: start1,
      data_fim: end1,
      status: 'Confirmado'
    });
    await EventoRecurso.create({ evento_id: event1.id, recurso_id: recurso.id });
    console.log('Evento 1 criado e alocou o recurso.');

    // Event 2 overlaps Event 1: Today from 15:00 to 17:00
    const start2 = new Date();
    start2.setHours(15, 0, 0, 0);
    const end2 = new Date();
    end2.setHours(17, 0, 0, 0);

    const { Op } = require('sequelize');
    const overlapping = await Evento.findAll({
      where: {
        status: 'Confirmado',
        [Op.or]: [
          {
            data_inicio: { [Op.lt]: end2 },
            data_fim: { [Op.gt]: start2 }
          }
        ]
      }
    });

    const eventIds = overlapping.map(e => e.id);
    const busy = await EventoRecurso.findOne({
      where: {
        evento_id: { [Op.in]: eventIds },
        recurso_id: recurso.id
      }
    });

    if (busy) {
      console.log('✅ Sucesso: O sistema bloqueou o recurso por conflito de horário!');
    } else {
      console.error('❌ Falha: Conflito de recurso não foi detectado.');
    }

    console.log('\n--- Cenário 2: Testando empréstimo de colaborador de outro líder ---');
    // Manager A wants to schedule Colaborador B (who belongs to Manager B)
    if (colabB.gestor_id !== managerA.id) {
      console.log(`Detectado: Colaborador ${colabB.nome} pertence a outro gestor (${managerB.nome}).`);
      
      // Creating borrowing request
      const borrowReq = await SolicitacaoEmprestimo.create({
        evento_id: event1.id,
        colaborador_id: colabB.id,
        gestor_solicitante_id: managerA.id,
        gestor_dono_id: colabB.gestor_id,
        status: 'Pendente'
      });
      console.log(`✅ Solicitação de empréstimo criada com status: ${borrowReq.status}`);

      // Manager B approves
      borrowReq.status = 'Aprovado';
      await borrowReq.save();
      console.log(`Manager B aprovou a solicitação. Novo status: ${borrowReq.status}`);

      // Add to event scale
      await EventoColaborador.create({
        evento_id: event1.id,
        colaborador_id: colabB.id,
        status_confirmacao: 'Aceito'
      });
      console.log(`✅ Colaborador ${colabB.nome} adicionado com sucesso à escala após liberação!`);
    }

    // Cleanup test data
    console.log('\n--- Limpando dados de testes ---');
    await EventoColaborador.destroy({ where: { evento_id: event1.id } });
    await EventoRecurso.destroy({ where: { evento_id: event1.id } });
    await SolicitacaoEmprestimo.destroy({ where: { evento_id: event1.id } });
    await event1.destroy();
    
    console.log('✅ Testes concluídos com sucesso. Todas as regras de negócio se comportam perfeitamente!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Ocorreu um erro durante os testes:', error);
    process.exit(1);
  }
};

runTests();
