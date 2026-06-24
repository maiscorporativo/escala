const { Op } = require('sequelize');
const { 
  Evento, 
  Colaborador, 
  Recurso, 
  EventoColaborador, 
  EventoRecurso, 
  SolicitacaoEmprestimo, 
  Afastamento,
  Gestor,
  sequelize 
} = require('../models');
const mockDb = require('../utils/mockDb');

const emailService = require('../services/emailService');
const whatsappService = require('../services/whatsappService');

// Get all events
exports.getAll = async (req, res) => {
  const { start, end } = req.query; // optional date filters
  try {
    if (mockDb.isOffline()) {
      return res.json(mockDb.getEventos());
    }

    const where = {};
    if (start && end) {
      where[Op.or] = [
        {
          data_inicio: { [Op.between]: [new Date(start), new Date(end)] }
        },
        {
          data_fim: { [Op.between]: [new Date(start), new Date(end)] }
        },
        {
          data_inicio: { [Op.lte]: new Date(start) },
          data_fim: { [Op.gte]: new Date(end) }
        }
      ];
    }

    const events = await Evento.findAll({
      where,
      include: [
        { 
          model: Gestor, 
          as: 'criador', 
          attributes: ['id', 'nome', 'email', 'whatsapp'] 
        },
        {
          model: Colaborador,
          as: 'colaboradores',
          attributes: ['id', 'nome', 'email', 'whatsapp', 'gestor_id'],
          through: { attributes: ['status_confirmacao'] }
        },
        {
          model: Recurso,
          as: 'recursos',
          attributes: ['id', 'nome', 'tipo', 'status']
        }
      ],
      order: [['data_inicio', 'ASC']]
    });

    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao carregar eventos.' });
  }
};

// Get single event
exports.getOne = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      const e = mockDb.getEventos().find(x => x.id === parseInt(req.params.id));
      if (!e) return res.status(404).json({ error: 'Evento não encontrado.' });
      return res.json(e);
    }

    const event = await Evento.findByPk(req.params.id, {
      include: [
        { 
          model: Gestor, 
          as: 'criador', 
          attributes: ['id', 'nome', 'email', 'whatsapp'] 
        },
        {
          model: Colaborador,
          as: 'colaboradores',
          attributes: ['id', 'nome', 'email', 'whatsapp', 'gestor_id'],
          through: { attributes: ['status_confirmacao'] },
          include: [{ model: Gestor, as: 'gestor', attributes: ['id', 'nome'] }]
        },
        {
          model: Recurso,
          as: 'recursos',
          attributes: ['id', 'nome', 'tipo', 'status']
        },
        {
          model: SolicitacaoEmprestimo,
          as: 'solicitacoes',
          include: [
            { model: Colaborador, as: 'colaborador', attributes: ['id', 'nome'] },
            { model: Gestor, as: 'dono', attributes: ['id', 'nome'] }
          ]
        }
      ]
    });

    if (!event) return res.status(404).json({ error: 'Evento não encontrado.' });
    res.json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao carregar evento.' });
  }
};

// Create Event
exports.create = async (req, res) => {
  const { nome, tipo, descricao, data_inicio, data_fim, local, colaboradorIds = [], recursoIds = [] } = req.body;
  const gestor_criador_id = req.user.id;

  if (req.user.role !== 'gestor') {
    return res.status(403).json({ error: 'Apenas gestores podem cadastrar eventos.' });
  }

  try {
    if (!nome || !tipo || !data_inicio || !data_fim || !local) {
      return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });
    }

    if (new Date(data_inicio) >= new Date(data_fim)) {
      return res.status(400).json({ error: 'A data de término deve ser posterior à data de início.' });
    }

    if (mockDb.isOffline()) {
      // Create request entries for foreign collaborators if offline
      const foreignColabs = mockDb.getColaboradores().filter(c => colaboradorIds.map(Number).includes(c.id) && c.gestor_id !== gestor_criador_id);
      const e = mockDb.createEvento(req.body, gestor_criador_id);
      
      foreignColabs.forEach(colab => {
        mockDb.createSolicitacao({
          evento_id: e.id,
          colaborador_id: colab.id,
          gestor_solicitante_id: gestor_criador_id,
          gestor_dono_id: colab.gestor_id,
          status: 'Pendente',
          evento: e,
          colaborador: colab,
          solicitante: { id: gestor_criador_id, nome: 'Paulo Cardoso' },
          dono: { id: colab.gestor_id, nome: colab.gestor?.nome || 'Gestor' }
        });
      });

      return res.status(201).json({
        message: 'Evento cadastrado com sucesso!',
        evento: e,
        solicitacoesCriadas: foreignColabs.length
      });
    }

    // 1. Check date overlaps for events
    const overlappingEvents = await Evento.findAll({
      where: {
        status: 'Confirmado',
        [Op.or]: [
          {
            data_inicio: { [Op.lt]: new Date(data_fim) },
            data_fim: { [Op.gt]: new Date(data_inicio) }
          }
        ]
      }
    });

    const eventIds = overlappingEvents.map(e => e.id);

    // 2. RESOURCE VALIDATION (Overlap)
    if (recursoIds.length > 0 && eventIds.length > 0) {
      const busyResources = await EventoRecurso.findAll({
        where: {
          evento_id: { [Op.in]: eventIds },
          recurso_id: { [Op.in]: recursoIds }
        }
      });

      if (busyResources.length > 0) {
        const busyIds = busyResources.map(br => br.recurso_id);
        const conflicted = await Recurso.findAll({ where: { id: { [Op.in]: busyIds } } });
        const conflictedNames = conflicted.map(r => r.nome).join(', ');
        return res.status(400).json({ 
          error: `Conflito de Recursos: Os seguintes recursos já estão alocados para outros eventos no mesmo horário: ${conflictedNames}` 
        });
      }
    }

    // 3. COLLABORATOR VALIDATION: Absence / Vacations
    const start_date_only = data_inicio.split('T')[0];
    const end_date_only = data_fim.split('T')[0];
    if (colaboradorIds.length > 0) {
      const onLeave = await Afastamento.findAll({
        where: {
          colaborador_id: { [Op.in]: colaboradorIds },
          data_inicio: { [Op.lte]: end_date_only },
          data_fim: { [Op.gte]: start_date_only }
        },
        include: [{ model: Colaborador, as: 'colaborador', attributes: ['nome'] }]
      });

      if (onLeave.length > 0) {
        const leaveNames = onLeave.map(ol => ol.colaborador.nome).join(', ');
        return res.status(400).json({ 
          error: `Conflito de Férias/Afastamento: Os seguintes colaboradores estão indisponíveis: ${leaveNames}` 
        });
      }
    }

    // 4. COLLABORATOR VALIDATION: Double booking
    if (colaboradorIds.length > 0 && eventIds.length > 0) {
      const busyColabs = await EventoColaborador.findAll({
        where: {
          evento_id: { [Op.in]: eventIds },
          colaborador_id: { [Op.in]: colaboradorIds },
          status_confirmacao: { [Op.in]: ['Pendente', 'Aceito'] }
        }
      });

      if (busyColabs.length > 0) {
        const busyIds = busyColabs.map(bc => bc.colaborador_id);
        const conflicted = await Colaborador.findAll({ where: { id: { [Op.in]: busyIds } } });
        const conflictedNames = conflicted.map(c => c.nome).join(', ');
        return res.status(400).json({ 
          error: `Conflito de Escala: Os seguintes colaboradores já estão escalados em outro evento no mesmo horário: ${conflictedNames}` 
        });
      }
    }

    // 5. Separate Collaborators: Own Team vs Other Teams
    const requestedColabs = await Colaborador.findAll({
      where: { id: { [Op.in]: colaboradorIds } }
    });

    const ownColabs = [];
    const foreignColabs = [];
    requestedColabs.forEach(colab => {
      if (colab.gestor_id === gestor_criador_id) {
        ownColabs.push(colab);
      } else {
        foreignColabs.push(colab);
      }
    });

    // 6. DB Transaction - Save Event and relations
    const result = await sequelize.transaction(async (t) => {
      // Create Event
      const event = await Evento.create({
        gestor_criador_id,
        nome,
        tipo,
        descricao,
        data_inicio,
        data_fim,
        local
      }, { transaction: t });

      // Associate resources
      if (recursoIds.length > 0) {
        await event.setRecursos(recursoIds, { transaction: t });
      }

      // Associate own collaborators immediately (confirmed)
      if (ownColabs.length > 0) {
        const ownAssociations = ownColabs.map(c => ({
          evento_id: event.id,
          colaborador_id: c.id,
          status_confirmacao: 'Aceito'
        }));
        await EventoColaborador.bulkCreate(ownAssociations, { transaction: t });
      }

      // Create borrow requests for foreign collaborators
      const borrowRequests = [];
      for (const colab of foreignColabs) {
        const req = await SolicitacaoEmprestimo.create({
          evento_id: event.id,
          colaborador_id: colab.id,
          gestor_solicitante_id: gestor_criador_id,
          gestor_dono_id: colab.gestor_id,
          status: 'Pendente'
        }, { transaction: t });
        borrowRequests.push(req);
      }

      return { event, borrowRequests };
    });

    const creatorGestor = await Gestor.findByPk(gestor_criador_id);

    // 7. Background Notifications (Non-blocking)
    // Notify own collaborators
    ownColabs.forEach(async (c) => {
      await emailService.sendConvocation(c, result.event);
      await whatsappService.sendConvocation(c, result.event);
    });

    // Notify foreign managers of borrow requests
    for (const req of result.borrowRequests) {
      const colab = foreignColabs.find(c => c.id === req.colaborador_id);
      const owner = await Gestor.findByPk(req.gestor_dono_id);
      if (owner && colab) {
        await emailService.sendBorrowRequest(owner, creatorGestor, colab, result.event);
        await whatsappService.sendBorrowRequest(owner, creatorGestor, colab, result.event);
      }
    }

    res.status(201).json({
      message: 'Evento cadastrado com sucesso!',
      evento: result.event,
      solicitacoesCriadas: result.borrowRequests.length
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar evento.' });
  }
};

// Update Event
exports.update = async (req, res) => {
  const { nome, tipo, descricao, data_inicio, data_fim, local, colaboradorIds = [], recursoIds = [] } = req.body;
  const eventId = req.params.id;

  try {
    if (mockDb.isOffline()) {
      const e = mockDb.updateEvento(eventId, req.body);
      if (!e) return res.status(404).json({ error: 'Evento não encontrado.' });
      return res.json({ message: 'Evento atualizado com sucesso!', evento: e });
    }

    const event = await Evento.findByPk(eventId);
    if (!event) return res.status(404).json({ error: 'Evento não encontrado.' });

    // Validate permission (only creator can update)
    if (req.user.role !== 'gestor' || event.gestor_criador_id !== req.user.id) {
      return res.status(403).json({ error: 'Você não tem permissão para editar este evento.' });
    }

    if (nome) event.nome = nome;
    if (tipo) event.tipo = tipo;
    if (descricao !== undefined) event.descricao = descricao;
    if (local) event.local = local;
    
    let datesChanged = false;
    if (data_inicio && data_fim) {
      if (new Date(data_inicio) >= new Date(data_fim)) {
        return res.status(400).json({ error: 'A data de término deve ser posterior à data de início.' });
      }
      if (
        new Date(data_inicio).getTime() !== new Date(event.data_inicio).getTime() ||
        new Date(data_fim).getTime() !== new Date(event.data_fim).getTime()
      ) {
        event.data_inicio = new Date(data_inicio);
        event.data_fim = new Date(data_fim);
        datesChanged = true;
      }
    }

    // Overlap checks
    const targetStart = event.data_inicio;
    const targetEnd = event.data_fim;

    const overlappingEvents = await Evento.findAll({
      where: {
        id: { [Op.ne]: eventId },
        status: 'Confirmado',
        [Op.or]: [
          {
            data_inicio: { [Op.lt]: targetEnd },
            data_fim: { [Op.gt]: targetStart }
          }
        ]
      }
    });
    const eventIds = overlappingEvents.map(e => e.id);

    // Resources validation
    if (recursoIds.length > 0 && eventIds.length > 0) {
      const busyResources = await EventoRecurso.findAll({
        where: {
          evento_id: { [Op.in]: eventIds },
          recurso_id: { [Op.in]: recursoIds }
        }
      });
      if (busyResources.length > 0) {
        const busyIds = busyResources.map(br => br.recurso_id);
        const conflicted = await Recurso.findAll({ where: { id: { [Op.in]: busyIds } } });
        const conflictedNames = conflicted.map(r => r.nome).join(', ');
        return res.status(400).json({ 
          error: `Conflito de Recursos: Recursos em uso por outro evento: ${conflictedNames}` 
        });
      }
    }

    // Collaborators vacations validation
    const start_date_only = targetStart.toISOString().split('T')[0];
    const end_date_only = targetEnd.toISOString().split('T')[0];
    if (colaboradorIds.length > 0) {
      const onLeave = await Afastamento.findAll({
        where: {
          colaborador_id: { [Op.in]: colaboradorIds },
          data_inicio: { [Op.lte]: end_date_only },
          data_fim: { [Op.gte]: start_date_only }
        },
        include: [{ model: Colaborador, as: 'colaborador', attributes: ['nome'] }]
      });
      if (onLeave.length > 0) {
        const leaveNames = onLeave.map(ol => ol.colaborador.nome).join(', ');
        return res.status(400).json({ 
          error: `Conflito de Férias/Afastamento: Colaboradores em período de ausência: ${leaveNames}` 
        });
      }
    }

    // Collaborators double booking validation
    if (colaboradorIds.length > 0 && eventIds.length > 0) {
      const busyColabs = await EventoColaborador.findAll({
        where: {
          evento_id: { [Op.in]: eventIds },
          colaborador_id: { [Op.in]: colaboradorIds },
          status_confirmacao: { [Op.in]: ['Pendente', 'Aceito'] }
        }
      });
      if (busyColabs.length > 0) {
        const busyIds = busyColabs.map(bc => bc.colaborador_id);
        const conflicted = await Colaborador.findAll({ where: { id: { [Op.in]: busyIds } } });
        const conflictedNames = conflicted.map(c => c.nome).join(', ');
        return res.status(400).json({ 
          error: `Conflito de Escala: Colaboradores já escalados em outros eventos: ${conflictedNames}` 
        });
      }
    }

    // Separate Collaborators
    const requestedColabs = await Colaborador.findAll({
      where: { id: { [Op.in]: colaboradorIds } }
    });

    const ownColabs = [];
    const foreignColabs = [];
    requestedColabs.forEach(colab => {
      if (colab.gestor_id === event.gestor_criador_id) {
        ownColabs.push(colab);
      } else {
        foreignColabs.push(colab);
      }
    });

    // Transaction updates
    await sequelize.transaction(async (t) => {
      await event.save({ transaction: t });

      // Update resources
      await event.setRecursos(recursoIds, { transaction: t });

      // For own collaborators, overwrite relationship (confirmed)
      // Delete old collaborators that are not in the new own list
      await EventoColaborador.destroy({
        where: {
          evento_id: event.id,
          // Only delete team members from the creator's own team (or we can handle it carefully)
        },
        transaction: t
      });

      // Insert new own colabs
      if (ownColabs.length > 0) {
        const ownAssociations = ownColabs.map(c => ({
          evento_id: event.id,
          colaborador_id: c.id,
          status_confirmacao: 'Aceito'
        }));
        await EventoColaborador.bulkCreate(ownAssociations, { transaction: t });
      }

      // Check which foreign colabs already have pending or approved borrow requests for this event
      const existingRequests = await SolicitacaoEmprestimo.findAll({
        where: { evento_id: event.id }
      });

      for (const colab of foreignColabs) {
        const hasReq = existingRequests.find(r => r.colaborador_id === colab.id);
        if (!hasReq) {
          // Create new request
          const req = await SolicitacaoEmprestimo.create({
            evento_id: event.id,
            colaborador_id: colab.id,
            gestor_solicitante_id: event.gestor_criador_id,
            gestor_dono_id: colab.gestor_id,
            status: 'Pendente'
          }, { transaction: t });

          // Send notification in background
          const owner = await Gestor.findByPk(colab.gestor_id);
          const requester = await Gestor.findByPk(event.gestor_criador_id);
          if (owner && requester) {
            await emailService.sendBorrowRequest(owner, requester, colab, event);
            await whatsappService.sendBorrowRequest(owner, requester, colab, event);
          }
        } else if (hasReq.status === 'Aprovado') {
          // If already approved, insert into scaled colabs if not already there
          await EventoColaborador.findOrCreate({
            where: { evento_id: event.id, colaborador_id: colab.id },
            defaults: { status_confirmacao: 'Aceito' },
            transaction: t
          });
        }
      }
    });

    res.json({ message: 'Evento atualizado com sucesso!', evento: event });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao atualizar evento.' });
  }
};

// Delete Event
exports.delete = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      mockDb.deleteEvento(req.params.id);
      return res.json({ message: 'Evento deletado com sucesso.' });
    }

    const event = await Evento.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Evento não encontrado.' });

    // Validate permission
    if (req.user.role !== 'gestor' || event.gestor_criador_id !== req.user.id) {
      return res.status(403).json({ error: 'Você não tem permissão para remover este evento.' });
    }

    await event.destroy();
    res.json({ message: 'Evento deletado com sucesso.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao deletar evento.' });
  }
};
