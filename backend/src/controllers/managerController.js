const bcrypt = require('bcryptjs');
const { Gestor } = require('../models');
const mockDb = require('../utils/mockDb');

exports.getAll = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      return res.json(mockDb.getGestores());
    }
    const list = await Gestor.findAll({ 
      attributes: { exclude: ['senha_hash'] },
      order: [['nome', 'ASC']]
    });
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar gestores.' });
  }
};

exports.getOne = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      const g = mockDb.getGestor(req.params.id);
      if (!g) return res.status(404).json({ error: 'Gestor não encontrado.' });
      return res.json(g);
    }
    const gestor = await Gestor.findByPk(req.params.id, {
      attributes: { exclude: ['senha_hash'] }
    });
    if (!gestor) return res.status(404).json({ error: 'Gestor não encontrado.' });
    res.json(gestor);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar gestor.' });
  }
};

exports.create = async (req, res) => {
  const { nome, email, whatsapp, senha } = req.body;
  try {
    if (!nome || !email || !whatsapp || !senha) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
    }

    if (mockDb.isOffline()) {
      const list = mockDb.getGestores();
      if (list.some(g => g.email === email)) {
        return res.status(400).json({ error: 'E-mail já cadastrado.' });
      }
      const g = mockDb.createGestor({ nome, email, whatsapp });
      return res.status(201).json(g);
    }

    const exists = await Gestor.findOne({ where: { email } });
    if (exists) return res.status(400).json({ error: 'E-mail já cadastrado.' });

    const senha_hash = await bcrypt.hash(senha, 10);
    const gestor = await Gestor.create({ nome, email, whatsapp, senha_hash });

    const result = gestor.toJSON();
    delete result.senha_hash;

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar gestor.' });
  }
};

exports.update = async (req, res) => {
  const { nome, email, whatsapp, senha } = req.body;
  try {
    if (mockDb.isOffline()) {
      const g = mockDb.updateGestor(req.params.id, { nome, email, whatsapp });
      if (!g) return res.status(404).json({ error: 'Gestor não encontrado.' });
      return res.json(g);
    }

    const gestor = await Gestor.findByPk(req.params.id);
    if (!gestor) return res.status(404).json({ error: 'Gestor não encontrado.' });

    if (email && email !== gestor.email) {
      const exists = await Gestor.findOne({ where: { email } });
      if (exists) return res.status(400).json({ error: 'E-mail já em uso.' });
      gestor.email = email;
    }

    if (nome) gestor.nome = nome;
    if (whatsapp) gestor.whatsapp = whatsapp;
    
    if (senha) {
      gestor.senha_hash = await bcrypt.hash(senha, 10);
    }

    await gestor.save();
    
    const result = gestor.toJSON();
    delete result.senha_hash;

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar gestor.' });
  }
};

exports.delete = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      mockDb.deleteGestor(req.params.id);
      return res.json({ message: 'Gestor deletado com sucesso.' });
    }
    const gestor = await Gestor.findByPk(req.params.id);
    if (!gestor) return res.status(404).json({ error: 'Gestor não encontrado.' });

    await gestor.destroy();
    res.json({ message: 'Gestor deletado com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar gestor.' });
  }
};
