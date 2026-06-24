const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Gestor, Colaborador } = require('../models');
const mockDb = require('../utils/mockDb');

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ error: 'Por favor, informe e-mail e senha.' });
    }

    // Master Bypass for previewing the app without MySQL connection (only when database is offline)
    if (mockDb.isOffline() && email === 'paulo.cardoso@maiscorporativo.tur.br' && password === 'senha123') {
      const token = jwt.sign(
        { id: 999, email, role: 'gestor' },
        process.env.JWT_SECRET || 'escala_jwt_secret_token_key_change_me_99',
        { expiresIn: '24h' }
      );
      return res.json({
        token,
        user: {
          id: 999,
          nome: 'Paulo Cardoso',
          email,
          whatsapp: '+5518997170772',
          role: 'gestor'
        }
      });
    }

    // Check Gestor first
    let user;
    let role = 'gestor';
    try {
      user = await Gestor.findOne({ where: { email } });
      if (!user) {
        // Check Colaborador
        user = await Colaborador.findOne({ where: { email } });
        role = 'colaborador';
      }
    } catch (dbErr) {
      console.warn('MySQL desconectado. Falhando para credenciais mockadas...');
      // Fallback for default admin
      if (email === 'admin@maiscorporativo.tur.br' && password === 'senha123') {
        const token = jwt.sign(
          { id: 998, email, role: 'gestor' },
          process.env.JWT_SECRET || 'escala_jwt_secret_token_key_change_me_99',
          { expiresIn: '24h' }
        );
        return res.json({
          token,
          user: {
            id: 998,
            nome: 'Gestor Demonstrativo',
            email,
            whatsapp: '+5518997170772',
            role: 'gestor'
          }
        });
      }
      throw new Error('Banco de dados MySQL offline. Verifique sua conexão local.');
    }

    if (!user) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.senha_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    // Check if collaborator is active
    if (role === 'colaborador' && user.status === 'Inativo') {
      return res.status(403).json({ error: 'Seu cadastro está inativo. Entre em contato com seu gestor.' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role },
      process.env.JWT_SECRET || 'escala_jwt_secret_token_key_change_me_99',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        whatsapp: user.whatsapp,
        role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro no servidor ao tentar logar.' });
  }
};

exports.me = async (req, res) => {
  try {
    const { id, role } = req.user;

    // Handle mock users
    if (id === 999) {
      return res.json({
        id: 999,
        nome: 'Paulo Cardoso',
        email: 'paulo.cardoso@maiscorporativo.tur.br',
        whatsapp: '+5518997170772',
        role: 'gestor',
        gestor: null
      });
    }

    if (id === 998) {
      return res.json({
        id: 998,
        nome: 'Gestor Demonstrativo',
        email: 'admin@maiscorporativo.tur.br',
        whatsapp: '+5518997170772',
        role: 'gestor',
        gestor: null
      });
    }

    let user;

    if (role === 'gestor') {
      user = await Gestor.findByPk(id, { attributes: { exclude: ['senha_hash'] } });
    } else {
      user = await Colaborador.findByPk(id, { 
        attributes: { exclude: ['senha_hash'] },
        include: [{ model: Gestor, as: 'gestor', attributes: ['id', 'nome', 'email', 'whatsapp'] }]
      });
    }

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    res.json({
      id: user.id,
      nome: user.nome,
      email: user.email,
      whatsapp: user.whatsapp,
      role,
      gestor: user.gestor || null,
      status: user.status || undefined
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro no servidor ao obter sessão.' });
  }
};
