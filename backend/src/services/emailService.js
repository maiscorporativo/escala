const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.hostinger.com',
  port: parseInt(process.env.SMTP_PORT || '465'),
  secure: parseInt(process.env.SMTP_PORT || '465') === 465, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"${process.env.SMTP_FROM_NAME || 'Escala'}" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log('E-mail enviado com sucesso: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Erro ao enviar e-mail:', error);
    return false;
  }
};

// Template 1: Convocação de Colaborador
exports.sendConvocation = async (colaborador, evento) => {
  const dataStr = new Date(evento.data_inicio).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const dataFimStr = new Date(evento.data_fim).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #2c4aff; text-align: center;">Nova Convocação de Evento</h2>
      <p>Olá, <strong>${colaborador.nome}</strong>!</p>
      <p>Você foi escalado para um novo compromisso pela equipe da <strong>Mais Corporativo</strong>.</p>
      
      <div style="background-color: #f5f7ff; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #2c4aff;">
        <p style="margin: 5px 0;"><strong>Evento:</strong> ${evento.nome}</p>
        <p style="margin: 5px 0;"><strong>Tipo:</strong> ${evento.tipo}</p>
        <p style="margin: 5px 0;"><strong>Local:</strong> ${evento.local}</p>
        <p style="margin: 5px 0;"><strong>Início:</strong> ${dataStr}</p>
        <p style="margin: 5px 0;"><strong>Término:</strong> ${dataFimStr}</p>
      </div>

      <p>Por favor, acesse o sistema no link abaixo para verificar os detalhes da sua agenda:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://maiscorporativo.tur.br/projetos/escala" style="background-color: #2c4aff; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Acessar Minha Agenda</a>
      </div>
      <p style="font-size: 12px; color: #888888; text-align: center; margin-top: 30px;">
        Este é um e-mail automático enviado pelo Sistema Escala da Mais Corporativo.
      </p>
    </div>
  `;
  return sendEmail(colaborador.email, `Convocação: ${evento.nome}`, html);
};

// Template 2: Solicitação de Empréstimo de Colaborador (enviada ao gestor dono)
exports.sendBorrowRequest = async (gestorDono, gestorSolicitante, colaborador, evento) => {
  const dataStr = new Date(evento.data_inicio).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #1a33eb; text-align: center;">Solicitação de Liberação de Colaborador</h2>
      <p>Olá, <strong>${gestorDono.nome}</strong>!</p>
      <p>O gestor <strong>${gestorSolicitante.nome}</strong> está solicitando a liberação do colaborador <strong>${colaborador.nome}</strong> (da sua equipe) para trabalhar no seguinte evento:</p>
      
      <div style="background-color: #f5f7ff; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #1a33eb;">
        <p style="margin: 5px 0;"><strong>Evento:</strong> ${evento.nome}</p>
        <p style="margin: 5px 0;"><strong>Data de Início:</strong> ${dataStr}</p>
        <p style="margin: 5px 0;"><strong>Local:</strong> ${evento.local}</p>
      </div>

      <p>O colaborador não será alocado na agenda até que você aprove a solicitação no sistema.</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://maiscorporativo.tur.br/projetos/escala" style="background-color: #1a33eb; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Aprovar / Recusar Solicitação</a>
      </div>
      <p style="font-size: 12px; color: #888888; text-align: center; margin-top: 30px;">
        Mais Corporativo - Sistema Escala
      </p>
    </div>
  `;
  return sendEmail(gestorDono.email, `Solicitação de Liberação: ${colaborador.nome}`, html);
};

// Template 3: Resposta de Empréstimo (enviada ao gestor solicitante)
exports.sendBorrowResponse = async (gestorSolicitante, gestorDono, colaborador, evento, aprovado) => {
  const statusStr = aprovado ? 'APROVADA' : 'RECUSADA';
  const color = aprovado ? '#2e7d32' : '#c62828';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: ${color}; text-align: center;">Solicitação de Liberação ${statusStr}</h2>
      <p>Olá, <strong>${gestorSolicitante.nome}</strong>!</p>
      <p>A sua solicitação para escalar o colaborador <strong>${colaborador.nome}</strong> no evento <strong>${evento.nome}</strong> foi <strong>${statusStr.toLowerCase()}</strong> pelo líder da equipe, <strong>${gestorDono.nome}</strong>.</p>
      
      ${aprovado ? `<p style="color: #2e7d32; font-weight: bold;">O colaborador já foi automaticamente adicionado à escala do evento.</p>` : `<p style="color: #c62828; font-weight: bold;">O colaborador permanece indisponível para este evento.</p>`}
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://maiscorporativo.tur.br/projetos/escala" style="background-color: #333333; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Acessar o Painel</a>
      </div>
      <p style="font-size: 12px; color: #888888; text-align: center; margin-top: 30px;">
        Mais Corporativo - Sistema Escala
      </p>
    </div>
  `;
  return sendEmail(gestorSolicitante.email, `Solicitação de Liberação ${statusStr}: ${colaborador.nome}`, html);
};
