const { SolicitacaoEmprestimo, Evento, Colaborador, Gestor, EventoColaborador, sequelize } = require('../models');
const emailService = require('../services/emailService');
const whatsappService = require('../services/whatsappService');
const mockDb = require('../utils/mockDb');

// Get all borrow requests (sent and received)
exports.getAll = async (req, res) => {
  const { id, role } = req.user;

  try {
    if (mockDb.isOffline()) {
      const list = mockDb.getSolicitacoes().filter(s => {
        if (role === 'gestor') {
          return s.gestor_solicitante_id === parseInt(id) || s.gestor_dono_id === parseInt(id);
        }
        return s.colaborador_id === parseInt(id);
      });
      return res.json(list);
    }

    let whereClause = {};

    if (role === 'gestor') {
      // Return requests where they are either the requester or the owner
      whereClause = {
        [sequelize.Sequelize.Op.or]: [
          { gestor_solicitante_id: id },
          { gestor_dono_id: id }
        ]
      };
    } else {
      // For collaborator, only return requests involving them
      whereClause = { colaborador_id: id };
    }

    const list = await SolicitacaoEmprestimo.findAll({
      where: whereClause,
      include: [
        { model: Evento, as: 'evento', attributes: ['id', 'nome', 'tipo', 'data_inicio', 'data_fim', 'local'] },
        { model: Colaborador, as: 'colaborador', attributes: ['id', 'nome', 'email', 'whatsapp'] },
        { model: Gestor, as: 'solicitante', attributes: ['id', 'nome', 'email', 'whatsapp'] },
        { model: Gestor, as: 'dono', attributes: ['id', 'nome', 'email', 'whatsapp'] }
      ],
      order: [['criado_em', 'DESC']]
    });

    res.json(list);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao carregar solicitações.' });
  }
};

// Approve or decline request
exports.updateStatus = async (req, res) => {
  const { status, observacao } = req.body; // 'Aprovado' or 'Recusado'
  const requestId = req.params.id;
  const gestorId = req.user.id;

  if (req.user.role !== 'gestor') {
    return res.status(403).json({ error: 'Apenas gestores podem aprovar/recusar solicitações.' });
  }

  try {
    if (!['Aprovado', 'Recusado'].includes(status)) {
      return res.status(400).json({ error: 'Status inválido. Deve ser Aprovado ou Recusado.' });
    }

    if (mockDb.isOffline()) {
      const request = mockDb.getSolicitacoes().find(s => s.id === parseInt(requestId));
      if (!request) return res.status(404).json({ error: 'Solicitação não encontrada.' });
      
      const updated = mockDb.updateSolicitacao(requestId, status, observacao);
      
      // Add collaborator to event if approved
      if (status === 'Aprovado') {
        const evt = mockDb.getEventos().find(e => e.id === request.evento_id);
        const colab = mockDb.getColaboradores().find(c => c.id === request.colaborador_id);
        if (evt && colab && !evt.colaboradores.some(c => c.id === colab.id)) {
          evt.colaboradores.push(colab);
        }
      }
      return res.json({ message: `Solicitação ${status.toLowerCase()} com sucesso!`, solicitacao: updated });
    }

    const request = await SolicitacaoEmprestimo.findByPk(requestId, {
      include: [
        { model: Evento, as: 'evento' },
        { model: Colaborador, as: 'colaborador' },
        { model: Gestor, as: 'solicitante' },
        { model: Gestor, as: 'dono' }
      ]
    });

    if (!request) return res.status(404).json({ error: 'Solicitação não encontrada.' });

    // Validate permission: only the OWNER of the collaborator can approve/decline
    if (request.gestor_dono_id !== gestorId) {
      return res.status(403).json({ error: 'Apenas o gestor responsável por este colaborador pode tomar esta decisão.' });
    }

    if (request.status !== 'Pendente') {
      return res.status(400).json({ error: 'Esta solicitação já foi respondida.' });
    }

    const result = await sequelize.transaction(async (t) => {
      // Update request status
      request.status = status;
      if (observacao) request.observacao = observacao;
      await request.save({ transaction: t });

      // If approved, insert collaborator in event
      if (status === 'Aprovado') {
        await EventoColaborador.findOrCreate({
          where: { 
            evento_id: request.evento_id, 
            colaborador_id: request.colaborador_id 
          },
          defaults: {
            status_confirmacao: 'Aceito' // Directly confirm since the manager authorized it
          },
          transaction: t
        });
      }

      return request;
    });

    // Notify borrowing manager of decision (Email and WhatsApp)
    await emailService.sendBorrowResponse(
      request.solicitante, 
      request.dono, 
      request.colaborador, 
      request.evento, 
      status === 'Aprovado'
    );
    await whatsappService.sendBorrowResponse(
      request.solicitante, 
      request.dono, 
      request.colaborador, 
      request.evento, 
      status === 'Aprovado'
    );

    // If approved, notify the collaborator that they have been added to the event scale
    if (status === 'Aprovado') {
      await emailService.sendConvocation(request.colaborador, request.evento);
      await whatsappService.sendConvocation(request.colaborador, request.evento);
    }

    res.json({ message: `Solicitação ${status.toLowerCase()} com sucesso!`, solicitacao: result });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao processar solicitação.' });
  }
};
