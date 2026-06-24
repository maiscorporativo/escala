let gestores = [
  { id: 999, nome: 'Paulo Cardoso', email: 'paulo.cardoso@maiscorporativo.tur.br', whatsapp: '+5518997170772' },
  { id: 998, nome: 'Gestor Demonstrativo', email: 'admin@maiscorporativo.tur.br', whatsapp: '+5518997170772' }
];

let colaboradores = [
  { id: 1, gestor_id: 999, nome: 'Ana Silva (Equipe Paulo)', email: 'ana@maiscorporativo.tur.br', whatsapp: '5518997170773', status: 'Ativo', gestor: { id: 999, nome: 'Paulo Cardoso' } },
  { id: 2, gestor_id: 998, nome: 'Bruno Souza (Equipe Demo)', email: 'bruno@maiscorporativo.tur.br', whatsapp: '5518997170774', status: 'Ativo', gestor: { id: 998, nome: 'Gestor Demonstrativo' } }
];

let recursos = [
  { id: 1, nome: 'Van Executiva Sprinter', tipo: 'Veículo', descricao: 'Placa ABC-1234', status: 'Disponível' },
  { id: 2, nome: 'Projetor Laser 4K', tipo: 'Equipamento', descricao: 'Marca Epson', status: 'Disponível' }
];

let eventos = [
  {
    id: 1,
    gestor_criador_id: 999,
    nome: 'Jantar de Incentivo Toyota',
    tipo: 'Jantar Corporativo',
    local: 'Coco Bambu, São Paulo',
    data_inicio: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    data_fim: new Date(Date.now() + 100800000).toISOString(),
    status: 'Confirmado',
    criador: { id: 999, nome: 'Paulo Cardoso' },
    colaboradores: [
      { id: 1, nome: 'Ana Silva (Equipe Paulo)', email: 'ana@maiscorporativo.tur.br' }
    ],
    recursos: [
      { id: 1, nome: 'Van Executiva Sprinter' }
    ],
    solicitacoes: []
  }
];

let solicitacoes = [];
let mensagens = [];
let afastamentos = [];

module.exports = {
  isOffline: () => process.env.DB_OFFLINE === 'true',

  // --- GESTORES ---
  getGestores: () => gestores,
  getGestor: (id) => gestores.find(g => g.id === parseInt(id)),
  createGestor: (data) => {
    const newGestor = { id: Date.now(), ...data };
    gestores.push(newGestor);
    return newGestor;
  },
  updateGestor: (id, data) => {
    const idx = gestores.findIndex(g => g.id === parseInt(id));
    if (idx === -1) return null;
    gestores[idx] = { ...gestores[idx], ...data };
    return gestores[idx];
  },
  deleteGestor: (id) => {
    gestores = gestores.filter(g => g.id !== parseInt(id));
    return true;
  },

  // --- COLABORADORES ---
  getColaboradores: () => colaboradores,
  getColaborador: (id) => colaboradores.find(c => c.id === parseInt(id)),
  createColaborador: (data) => {
    const gestor = gestores.find(g => g.id === parseInt(data.gestor_id)) || { id: data.gestor_id, nome: 'Gestor' };
    const newColab = { id: Date.now(), ...data, gestor };
    colaboradores.push(newColab);
    return newColab;
  },
  updateColaborador: (id, data) => {
    const idx = colaboradores.findIndex(c => c.id === parseInt(id));
    if (idx === -1) return null;
    const gestor = gestores.find(g => g.id === parseInt(data.gestor_id || colaboradores[idx].gestor_id));
    colaboradores[idx] = { ...colaboradores[idx], ...data, gestor };
    return colaboradores[idx];
  },
  deleteColaborador: (id) => {
    colaboradores = colaboradores.filter(c => c.id !== parseInt(id));
    return true;
  },

  // --- RECURSOS ---
  getRecursos: () => recursos,
  getRecurso: (id) => recursos.find(r => r.id === parseInt(id)),
  createRecurso: (data) => {
    const newRec = { id: Date.now(), ...data };
    recursos.push(newRec);
    return newRec;
  },
  updateRecurso: (id, data) => {
    const idx = recursos.findIndex(r => r.id === parseInt(id));
    if (idx === -1) return null;
    recursos[idx] = { ...recursos[idx], ...data };
    return recursos[idx];
  },
  deleteRecurso: (id) => {
    recursos = recursos.filter(r => r.id !== parseInt(id));
    return true;
  },

  // --- EVENTOS ---
  getEventos: () => eventos,
  createEvento: (data, gestorId) => {
    const criador = gestores.find(g => g.id === parseInt(gestorId)) || { id: gestorId, nome: 'Paulo Cardoso' };
    const eventColabs = colaboradores.filter(c => data.colaboradorIds?.map(Number).includes(c.id));
    const eventRecs = recursos.filter(r => data.recursoIds?.map(Number).includes(r.id));
    
    const newEvt = {
      id: Date.now(),
      nome: data.nome,
      tipo: data.tipo,
      descricao: data.descricao,
      local: data.local,
      data_inicio: data.data_inicio,
      data_fim: data.data_fim,
      status: 'Confirmado',
      criador,
      colaboradores: eventColabs,
      recursos: eventRecs,
      solicitacoes: []
    };
    eventos.push(newEvt);
    return newEvt;
  },
  updateEvento: (id, data) => {
    const idx = eventos.findIndex(e => e.id === parseInt(id));
    if (idx === -1) return null;
    const eventColabs = colaboradores.filter(c => data.colaboradorIds?.map(Number).includes(c.id));
    const eventRecs = recursos.filter(r => data.recursoIds?.map(Number).includes(r.id));
    eventos[idx] = {
      ...eventos[idx],
      ...data,
      colaboradores: eventColabs,
      recursos: eventRecs
    };
    return eventos[idx];
  },
  deleteEvento: (id) => {
    eventos = eventos.filter(e => e.id !== parseInt(id));
    return true;
  },

  // --- SOLICITACOES ---
  getSolicitacoes: () => solicitacoes,
  createSolicitacao: (data) => {
    const newReq = { id: Date.now(), ...data };
    solicitacoes.push(newReq);
    return newReq;
  },
  updateSolicitacao: (id, status, observacao = '') => {
    const idx = solicitacoes.findIndex(s => s.id === parseInt(id));
    if (idx === -1) return null;
    solicitacoes[idx].status = status;
    solicitacoes[idx].observacao = observacao;
    return solicitacoes[idx];
  },

  // --- MENSAGENS ---
  getMensagens: (uId, uRole) => {
    return mensagens.filter(m => 
      (m.remetente_id === parseInt(uId) && m.remetente_tipo === uRole) ||
      (m.destinatario_id === parseInt(uId) && m.destinatario_tipo === uRole)
    );
  },
  createMensagem: (data) => {
    const newMsg = { id: Date.now(), criado_em: new Date().toISOString(), lido: false, ...data };
    mensagens.push(newMsg);
    return newMsg;
  },

  // --- AFASTAMENTOS ---
  getAfastamentos: () => afastamentos,
  createAfastamento: (data) => {
    const newAf = { id: Date.now(), ...data };
    afastamentos.push(newAf);
    return newAf;
  },
  deleteAfastamento: (id) => {
    afastamentos = afastamentos.filter(a => a.id !== parseInt(id));
    return true;
  }
};
