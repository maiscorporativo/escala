const bcrypt = require('bcryptjs');
const { Colaborador, Gestor, Afastamento } = require('../models');
const mockDb = require('../utils/mockDb');

// CRUD for Colaboradores
exports.getAll = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      return res.json(mockDb.getColaboradores());
    }
    const list = await Colaborador.findAll({
      attributes: { exclude: ['senha_hash'] },
      include: [{ model: Gestor, as: 'gestor', attributes: ['id', 'nome', 'email', 'whatsapp'] }],
      order: [['nome', 'ASC']]
    });
    res.json(list);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao carregar colaboradores.' });
  }
};

exports.getOne = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      const c = mockDb.getColaborador(req.params.id);
      if (!c) return res.status(404).json({ error: 'Colaborador não encontrado.' });
      return res.json(c);
    }
    const colaborador = await Colaborador.findByPk(req.params.id, {
      attributes: { exclude: ['senha_hash'] },
      include: [
        { model: Gestor, as: 'gestor', attributes: ['id', 'nome', 'email', 'whatsapp'] },
        { model: Afastamento, as: 'afastamentos' }
      ]
    });
    if (!colaborador) return res.status(404).json({ error: 'Colaborador não encontrado.' });
    res.json(colaborador);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar colaborador.' });
  }
};

exports.create = async (req, res) => {
  const { gestor_id, nome, email, whatsapp, senha, status } = req.body;
  try {
    if (!gestor_id || !nome || !email || !whatsapp || !senha) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
    }

    if (mockDb.isOffline()) {
      const list = mockDb.getColaboradores();
      if (list.some(c => c.email === email)) {
        return res.status(400).json({ error: 'E-mail já cadastrado.' });
      }
      const c = mockDb.createColaborador({ gestor_id, nome, email, whatsapp, status: status || 'Ativo' });
      return res.status(201).json(c);
    }

    // Verify email unique
    const exists = await Colaborador.findOne({ where: { email } });
    const existsGestor = await Gestor.findOne({ where: { email } });
    if (exists || existsGestor) {
      return res.status(400).json({ error: 'E-mail já cadastrado.' });
    }

    const senha_hash = await bcrypt.hash(senha, 10);
    const colab = await Colaborador.create({
      gestor_id,
      nome,
      email,
      whatsapp,
      senha_hash,
      status: status || 'Ativo'
    });

    const result = colab.toJSON();
    delete result.senha_hash;
    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar colaborador.' });
  }
};

exports.update = async (req, res) => {
  const { gestor_id, nome, email, whatsapp, senha, status } = req.body;
  try {
    if (mockDb.isOffline()) {
      const c = mockDb.updateColaborador(req.params.id, { gestor_id, nome, email, whatsapp, status });
      if (!c) return res.status(404).json({ error: 'Colaborador não encontrado.' });
      return res.json(c);
    }

    const colab = await Colaborador.findByPk(req.params.id);
    if (!colab) return res.status(404).json({ error: 'Colaborador não encontrado.' });

    // If updating email, check uniqueness
    if (email && email !== colab.email) {
      const exists = await Colaborador.findOne({ where: { email } });
      const existsGestor = await Gestor.findOne({ where: { email } });
      if (exists || existsGestor) {
        return res.status(400).json({ error: 'E-mail já em uso.' });
      }
      colab.email = email;
    }

    if (gestor_id) colab.gestor_id = gestor_id;
    if (nome) colab.nome = nome;
    if (whatsapp) colab.whatsapp = whatsapp;
    if (status) colab.status = status;
    
    if (senha) {
      colab.senha_hash = await bcrypt.hash(senha, 10);
    }

    await colab.save();

    const result = colab.toJSON();
    delete result.senha_hash;
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao atualizar colaborador.' });
  }
};

exports.delete = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      mockDb.deleteColaborador(req.params.id);
      return res.json({ message: 'Colaborador removido com sucesso.' });
    }
    const colab = await Colaborador.findByPk(req.params.id);
    if (!colab) return res.status(404).json({ error: 'Colaborador não encontrado.' });

    await colab.destroy();
    res.json({ message: 'Colaborador removido com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover colaborador.' });
  }
};


// Afastamentos (Vacations/Leaves) Management
exports.getAfastamentos = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      return res.json(mockDb.getAfastamentos().filter(a => a.colaborador_id === parseInt(req.params.id)));
    }
    const list = await Afastamento.findAll({
      where: { colaborador_id: req.params.id },
      order: [['data_inicio', 'ASC']]
    });
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar afastamentos.' });
  }
};

exports.createAfastamento = async (req, res) => {
  const { data_inicio, data_fim, motivo } = req.body;
  const colaborador_id = req.params.id;
  try {
    if (!data_inicio || !data_fim || !motivo) {
      return res.status(400).json({ error: 'Data de início, data de fim e motivo são obrigatórios.' });
    }

    // Simple validation: start before end
    if (new Date(data_inicio) > new Date(data_fim)) {
      return res.status(400).json({ error: 'A data de início não pode ser posterior à data de fim.' });
    }

    if (mockDb.isOffline()) {
      const a = mockDb.createAfastamento({ colaborador_id: parseInt(colaborador_id), data_inicio, data_fim, motivo });
      return res.status(201).json(a);
    }

    const afastamento = await Afastamento.create({
      colaborador_id,
      data_inicio,
      data_fim,
      motivo
    });

    res.status(201).json(afastamento);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao cadastrar afastamento.' });
  }
};

exports.deleteAfastamento = async (req, res) => {
  try {
    if (mockDb.isOffline()) {
      mockDb.deleteAfastamento(req.params.afastamentoId);
      return res.json({ message: 'Afastamento removido com sucesso.' });
    }
    const afastamento = await Afastamento.findByPk(req.params.afastamentoId);
    if (!afastamento) return res.status(404).json({ error: 'Afastamento não encontrado.' });

    await afastamento.destroy();
    res.json({ message: 'Afastamento removido com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover afastamento.' });
  }
};
