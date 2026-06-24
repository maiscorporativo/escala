const { Recurso } = require('../models');
const mockDb = require('../utils/mockDb');

exports.getAll = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      return res.json(mockDb.getRecursos());
    }
    const list = await Recurso.findAll({ order: [['nome', 'ASC']] });
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar recursos.' });
  }
};

exports.getOne = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      const r = mockDb.getRecurso(req.params.id);
      if (!r) return res.status(404).json({ error: 'Recurso não encontrado.' });
      return res.json(r);
    }
    const recurso = await Recurso.findByPk(req.params.id);
    if (!recurso) return res.status(404).json({ error: 'Recurso não encontrado.' });
    res.json(recurso);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar recurso.' });
  }
};

exports.create = async (req, res) => {
  const { nome, tipo, descricao, status } = req.body;
  try {
    if (!nome || !tipo) {
      return res.status(400).json({ error: 'Nome e tipo são obrigatórios.' });
    }

    if (mockDb.isOffline()) {
      const r = mockDb.createRecurso({ nome, tipo, descricao, status: status || 'Disponível' });
      return res.status(201).json(r);
    }

    const recurso = await Recurso.create({ nome, tipo, descricao, status: status || 'Disponível' });
    res.status(201).json(recurso);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao cadastrar recurso.' });
  }
};

exports.update = async (req, res) => {
  const { nome, tipo, descricao, status } = req.body;
  try {
    if (mockDb.isOffline()) {
      const r = mockDb.updateRecurso(req.params.id, { nome, tipo, descricao, status });
      if (!r) return res.status(404).json({ error: 'Recurso não encontrado.' });
      return res.json(r);
    }

    const recurso = await Recurso.findByPk(req.params.id);
    if (!recurso) return res.status(404).json({ error: 'Recurso não encontrado.' });

    if (nome) recurso.nome = nome;
    if (tipo) recurso.tipo = tipo;
    if (descricao !== undefined) recurso.descricao = descricao;
    if (status) recurso.status = status;

    await recurso.save();
    res.json(recurso);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar recurso.' });
  }
};

exports.delete = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      mockDb.deleteRecurso(req.params.id);
      return res.json({ message: 'Recurso removido com sucesso.' });
    }
    const recurso = await Recurso.findByPk(req.params.id);
    if (!recurso) return res.status(404).json({ error: 'Recurso não encontrado.' });

    await recurso.destroy();
    res.json({ message: 'Recurso removido com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar recurso.' });
  }
};
