const axios = require('axios').default; // or use standard fetch if we want to avoid extra dependency, but we can use global fetch in Node 18+! Node 18+ has fetch natively, which is awesome and requires zero extra imports!
// Let's use global fetch for Node 18+ to be super clean and fast.

const cleanNumber = (phone) => {
  if (!phone) return '';
  let cleaned = phone.replace(/\D/g, ''); // remove non-digits
  // If number doesn't start with 55 (Brazil) and is a local number, prepend 55
  if (cleaned.length >= 10 && cleaned.length <= 11 && !cleaned.startsWith('55')) {
    cleaned = '55' + cleaned;
  }
  return cleaned;
};

const sendWhatsAppMessage = async (toPhone, text) => {
  const url = process.env.EVOLUTION_API_URL;
  const apiKey = process.env.EVOLUTION_API_KEY;
  const instance = process.env.EVOLUTION_INSTANCE;

  if (!url || !apiKey || !instance) {
    console.log('WhatsApp Service desativado: Configurações da Evolution API não encontradas no .env');
    return false;
  }

  const number = cleanNumber(toPhone);
  if (!number) return false;

  try {
    const endpoint = `${url.replace(/\/$/, '')}/message/sendText/${instance}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': apiKey
      },
      body: JSON.stringify({
        number: number,
        options: {
          delay: 1000,
          presence: 'composing'
        },
        textMessage: {
          text: text
        }
      })
    });

    if (response.ok) {
      console.log(`Mensagem de WhatsApp enviada com sucesso para ${number}`);
      return true;
    } else {
      const errText = await response.text();
      console.error(`Erro ao disparar WhatsApp (Evolution API): ${response.status} - ${errText}`);
      return false;
    }
  } catch (error) {
    console.error('Erro na requisição para a Evolution API:', error);
    return false;
  }
};

// 1. Convocação de Colaborador
exports.sendConvocation = async (colaborador, evento) => {
  const dataStr = new Date(evento.data_inicio).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const text = `*Olá, ${colaborador.nome}!* 🗓️\n\nVocê foi escalado para um novo evento pela *Mais Corporativo*:\n\n📌 *Evento:* ${evento.nome}\n💼 *Tipo:* ${evento.tipo}\n📍 *Local:* ${evento.local}\n📅 *Início:* ${dataStr}\n\nPor favor, acesse o painel para verificar todos os detalhes:\n🔗 https://maiscorporativo.tur.br/projetos/escala`;
  return sendWhatsAppMessage(colaborador.whatsapp, text);
};

// 2. Solicitação de Empréstimo de Colaborador (enviada ao gestor dono)
exports.sendBorrowRequest = async (gestorDono, gestorSolicitante, colaborador, evento) => {
  const dataStr = new Date(evento.data_inicio).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const text = `*Olá, gestor(a) ${gestorDono.nome}!* ⚠️\n\nO gestor *${gestorSolicitante.nome}* está solicitando a liberação do colaborador *${colaborador.nome}* da sua equipe para o evento:\n\n📌 *Evento:* ${evento.nome}\n📅 *Data:* ${dataStr}\n📍 *Local:* ${evento.local}\n\nA liberação está pendente de sua aprovação no sistema:\n🔗 https://maiscorporativo.tur.br/projetos/escala`;
  return sendWhatsAppMessage(gestorDono.whatsapp, text);
};

// 3. Resposta de Empréstimo (enviada ao gestor solicitante)
exports.sendBorrowResponse = async (gestorSolicitante, gestorDono, colaborador, evento, aprovado) => {
  const statusStr = aprovado ? '✅ *APROVADA*' : '❌ *RECUSADA*';
  const text = `*Olá, gestor(a) ${gestorSolicitante.nome}!* 📢\n\nSua solicitação de liberação do colaborador *${colaborador.nome}* para o evento *${evento.nome}* foi ${statusStr} pelo líder da equipe (*${gestorDono.nome}*).\n\nVerifique o painel para mais informações:\n🔗 https://maiscorporativo.tur.br/projetos/escala`;
  return sendWhatsAppMessage(gestorSolicitante.whatsapp, text);
};
