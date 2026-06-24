const sequelize = require('../config/db');
const Gestor = require('./Gestor');
const Colaborador = require('./Colaborador');
const Evento = require('./Evento');
const Recurso = require('./Recurso');
const SolicitacaoEmprestimo = require('./SolicitacaoEmprestimo');
const Afastamento = require('./Afastamento');
const Mensagem = require('./Mensagem');
const EventoColaborador = require('./EventoColaborador');
const EventoRecurso = require('./EventoRecurso');

// 1. Gestor <-> Colaborador
Gestor.hasMany(Colaborador, { foreignKey: 'gestor_id', as: 'colaboradores' });
Colaborador.belongsTo(Gestor, { foreignKey: 'gestor_id', as: 'gestor' });

// 2. Gestor <-> Evento (Criador)
Gestor.hasMany(Evento, { foreignKey: 'gestor_criador_id', as: 'eventosCriados' });
Evento.belongsTo(Gestor, { foreignKey: 'gestor_criador_id', as: 'criador' });

// 3. Colaborador <-> Afastamento
Colaborador.hasMany(Afastamento, { foreignKey: 'colaborador_id', as: 'afastamentos' });
Afastamento.belongsTo(Colaborador, { foreignKey: 'colaborador_id', as: 'colaborador' });

// 4. Evento <-> Colaborador (Many-to-Many via Pivot)
Evento.belongsToMany(Colaborador, { 
  through: EventoColaborador, 
  foreignKey: 'evento_id', 
  otherKey: 'colaborador_id',
  as: 'colaboradores' 
});
Colaborador.belongsToMany(Evento, { 
  through: EventoColaborador, 
  foreignKey: 'colaborador_id', 
  otherKey: 'evento_id',
  as: 'eventos' 
});

// 5. Evento <-> Recurso (Many-to-Many via Pivot)
Evento.belongsToMany(Recurso, { 
  through: EventoRecurso, 
  foreignKey: 'evento_id', 
  otherKey: 'recurso_id',
  as: 'recursos' 
});
Recurso.belongsToMany(Evento, { 
  through: EventoRecurso, 
  foreignKey: 'recurso_id', 
  otherKey: 'evento_id',
  as: 'eventos' 
});

// 6. SolicitacaoEmprestimo Relationships
SolicitacaoEmprestimo.belongsTo(Evento, { foreignKey: 'evento_id', as: 'evento' });
SolicitacaoEmprestimo.belongsTo(Colaborador, { foreignKey: 'colaborador_id', as: 'colaborador' });
SolicitacaoEmprestimo.belongsTo(Gestor, { foreignKey: 'gestor_solicitante_id', as: 'solicitante' });
SolicitacaoEmprestimo.belongsTo(Gestor, { foreignKey: 'gestor_dono_id', as: 'dono' });

Evento.hasMany(SolicitacaoEmprestimo, { foreignKey: 'evento_id', as: 'solicitacoes' });
Colaborador.hasMany(SolicitacaoEmprestimo, { foreignKey: 'colaborador_id', as: 'solicitacoesEmprestimo' });

module.exports = {
  sequelize,
  Gestor,
  Colaborador,
  Evento,
  Recurso,
  SolicitacaoEmprestimo,
  Afastamento,
  Mensagem,
  EventoColaborador,
  EventoRecurso
};
