const { Mensagem, Gestor, Colaborador } = require('../models');
const { Op } = require('sequelize');
const mockDb = require('../utils/mockDb');

// Send internal message
exports.sendMessage = async (req, res) => {
  const { destinatario_id, destinatario_tipo, texto } = req.body;
  const remetente_id = req.user.id;
  const remetente_tipo = req.user.role; // 'gestor' or 'colaborador'

  try {
    if (!destinatario_id || !destinatario_tipo || !texto) {
      return res.status(400).json({ error: 'Destinatário e texto são obrigatórios.' });
    }

    if (!['gestor', 'colaborador'].includes(destinatario_tipo)) {
      return res.status(400).json({ error: 'Tipo de destinatário inválido.' });
    }

    if (mockDb.isOffline()) {
      const msg = mockDb.createMensagem({ remetente_id, remetente_tipo, destinatario_id: parseInt(destinatario_id), destinatario_tipo, texto });
      return res.status(201).json(msg);
    }

    const mensagem = await Mensagem.create({
      remetente_id,
      remetente_tipo,
      destinatario_id,
      destinatario_tipo,
      texto,
      lido: false
    });

    res.status(201).json(mensagem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao enviar mensagem.' });
  }
};

// Get chat history with a specific contact
exports.getConversation = async (req, res) => {
  const { contactId, contactType } = req.query;
  const userId = req.user.id;
  const userType = req.user.role;

  try {
    if (!contactId || !contactType) {
      return res.status(400).json({ error: 'Identificação do contato é obrigatória.' });
    }

    if (mockDb.isOffline()) {
      const messages = mockDb.getMensagens(userId, userType).filter(m => 
        (m.remetente_id === parseInt(contactId) && m.remetente_tipo === contactType) ||
        (m.destinatario_id === parseInt(contactId) && m.destinatario_tipo === contactType)
      );
      return res.json(messages);
    }

    // Get messages sent from user to contact, or from contact to user
    const messages = await Mensagem.findAll({
      where: {
        [Op.or]: [
          {
            remetente_id: userId,
            remetente_tipo: userType,
            destinatario_id: contactId,
            destinatario_tipo: contactType
          },
          {
            remetente_id: contactId,
            remetente_tipo: contactType,
            destinatario_id: userId,
            destinatario_tipo: userType
          }
        ]
      },
      order: [['criado_em', 'ASC']]
    });

    // Mark received messages as read
    await Mensagem.update(
      { lido: true },
      {
        where: {
          remetente_id: contactId,
          remetente_tipo: contactType,
          destinatario_id: userId,
          destinatario_tipo: userType,
          lido: false
        }
      }
    );

    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao obter conversa.' });
  }
};

// Get contacts list (Gestores and Colaboradores) to chat with
exports.getContacts = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      const gList = mockDb.getGestores().map(g => ({
        id: g.id,
        nome: g.nome,
        email: g.email,
        whatsapp: g.whatsapp,
        type: 'gestor'
      }));
      const cList = mockDb.getColaboradores().map(c => ({
        id: c.id,
        nome: c.nome,
        email: c.email,
        whatsapp: c.whatsapp,
        type: 'colaborador',
        gestor_id: c.gestor_id
      }));
      return res.json({ gestores: gList, colaboradores: cList });
    }

    const gestores = await Gestor.findAll({
      attributes: ['id', 'nome', 'email', 'whatsapp'],
      order: [['nome', 'ASC']]
    });

    const colaboradores = await Colaborador.findAll({
      attributes: ['id', 'nome', 'email', 'whatsapp', 'gestor_id', 'status'],
      where: { status: 'Ativo' },
      order: [['nome', 'ASC']]
    });

    // Map roles to each item
    const formattedGestores = gestores.map(g => ({
      id: g.id,
      nome: g.nome,
      email: g.email,
      whatsapp: g.whatsapp,
      type: 'gestor'
    }));

    const formattedColabs = colaboradores.map(c => ({
      id: c.id,
      nome: c.nome,
      email: c.email,
      whatsapp: c.whatsapp,
      type: 'colaborador',
      gestor_id: c.gestor_id
    }));

    res.json({
      gestores: formattedGestores,
      colaboradores: formattedColabs
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar contatos.' });
  }
};
