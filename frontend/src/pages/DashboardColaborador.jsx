import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import CalendarView from '../components/CalendarView';
import ChatView from '../components/ChatView';
import { 
  Calendar, 
  MessageSquare, 
  Palmtree, 
  User, 
  LogOut, 
  Moon, 
  Sun, 
  Bell, 
  Plus, 
  Trash, 
  Clock, 
  MapPin, 
  Lock,
  Menu,
  X
} from 'lucide-react';

export default function DashboardColaborador() {
  const { user, logout, apiFetch, darkMode, setDarkMode } = useAuth();
  const [activeTab, setActiveTab] = useState('agenda');
  const [events, setEvents] = useState([]);
  const [afastamentos, setAfastamentos] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Leave Form States
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveReason, setLeaveReason] = useState('Férias');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Profile Form States
  const [profilePhone, setProfilePhone] = useState(user.whatsapp || '');
  const [profilePass, setProfilePass] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch collaborator specific events
      const allEvents = await apiFetch('/eventos');
      // Filter events where collaborator is part of
      const myEvents = allEvents.filter(e => 
        e.colaboradores.some(c => c.id === user.id)
      );
      setEvents(myEvents);

      // Fetch leaves
      const leaves = await apiFetch(`/colaboradores/${user.id}/afastamentos`);
      setAfastamentos(leaves);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const handleCreateLeave = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    
    if (!leaveStart || !leaveEnd || !leaveReason) {
      setFormError('Preencha todos os campos.');
      return;
    }

    try {
      const newLeave = await apiFetch(`/colaboradores/${user.id}/afastamentos`, {
        method: 'POST',
        body: JSON.stringify({
          data_inicio: leaveStart,
          data_fim: leaveEnd,
          motivo: leaveReason
        })
      });
      setAfastamentos(prev => [...prev, newLeave].sort((a, b) => new Date(a.data_inicio) - new Date(b.data_inicio)));
      setLeaveStart('');
      setLeaveEnd('');
      setFormSuccess('Ausência registrada com sucesso!');
      fetchData(); // reload events if there was any conflict warning (though DB handles it, good to refresh)
    } catch (error) {
      setFormError(error.message || 'Erro ao registrar ausência.');
    }
  };

  const handleDeleteLeave = async (leaveId) => {
    if (!window.confirm('Deseja realmente excluir este período de ausência?')) return;
    try {
      await apiFetch(`/colaboradores/afastamentos/${leaveId}`, { method: 'DELETE' });
      setAfastamentos(prev => prev.filter(l => l.id !== leaveId));
    } catch (error) {
      alert(error.message || 'Erro ao excluir ausência.');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    try {
      const body = { whatsapp: profilePhone };
      if (profilePass) body.senha = profilePass;

      await apiFetch(`/colaboradores/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify(body)
      });
      setProfileSuccess('Perfil atualizado com sucesso!');
      setProfilePass('');
    } catch (error) {
      setProfileError(error.message || 'Erro ao atualizar perfil.');
    }
  };

  // Find next upcoming scale
  const upcomingEvents = events
    .filter(e => new Date(e.data_inicio) > new Date())
    .sort((a, b) => new Date(a.data_inicio) - new Date(b.data_inicio));
  const nextEvent = upcomingEvents[0] || null;

  const menuItems = [
    { id: 'agenda', label: 'Minha Agenda', icon: Calendar },
    { id: 'ausencias', label: 'Minhas Férias/Ausências', icon: Palmtree },
    { id: 'mensagens', label: 'Mensagens', icon: MessageSquare },
    { id: 'perfil', label: 'Meu Perfil', icon: User },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex w-72 flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0">
        {/* Brand */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
            E
          </div>
          <div>
            <h2 className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-100">Escala Corporativa</h2>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Colaborador Portal</p>
          </div>
        </div>

        {/* User Card */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
          <h4 className="font-bold text-xs truncate text-slate-700 dark:text-slate-300">{user.nome}</h4>
          <p className="text-[10px] text-slate-400 truncate mt-0.5">{user.email}</p>
          {user.gestor && (
            <p className="text-[10px] text-indigo-500 font-semibold mt-1">Líder: {user.gestor.nome}</p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 dark:shadow-none' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Footer Settings & Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition"
          >
            <span className="flex items-center gap-2">
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              {darkMode ? 'Tema Claro' : 'Tema Escuro'}
            </span>
          </button>
          
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            Sair do Sistema
          </button>
        </div>
      </aside>

      {/* Main Panel Column */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Mobile Header Bar */}
        <header className="lg:hidden h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 flex items-center justify-between z-20 shrink-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-sm bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Escala</span>
          </div>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>
        </header>

        {/* Mobile Menu Backdrop & Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-30 flex">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            
            {/* Drawer */}
            <div className="relative w-72 max-w-sm bg-white dark:bg-slate-900 h-full p-6 flex flex-col border-r border-slate-200 dark:border-slate-800 z-40 animate-slideRight">
              <div className="flex items-center justify-between mb-8">
                <span className="font-extrabold text-sm text-indigo-600">Menu</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-950/30 rounded-2xl">
                <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 truncate">{user.nome}</h4>
                <p className="text-[10px] text-slate-400 mt-1">Líder: {user.gestor?.nome || 'Nenhum'}</p>
              </div>

              <nav className="flex-1 space-y-2">
                {menuItems.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3.5 px-4.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 ${
                        isActive 
                          ? 'bg-indigo-600 text-white' 
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold transition"
              >
                <LogOut className="w-4 h-4" />
                Sair do Sistema
              </button>
            </div>
          </div>
        )}

        {/* Content Container */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">
          
          {/* Summary / Hero Card */}
          {nextEvent && activeTab === 'agenda' && (
            <div className="p-6 bg-gradient-to-br from-indigo-600 to-indigo-800 text-white rounded-3xl shadow-xl shadow-indigo-500/10 relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              {/* background element */}
              <div className="absolute right-[-10%] top-[-20%] w-60 h-60 rounded-full bg-white/10 blur-[80px]" />
              
              <div className="space-y-2 relative">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-md">
                  <Clock className="w-3.5 h-3.5" /> Próxima Convocação
                </div>
                <h3 className="text-xl md:text-2xl font-extrabold tracking-tight">{nextEvent.nome}</h3>
                <p className="text-indigo-200 text-xs flex items-center gap-1"><MapPin className="w-3.5 h-3.5 shrink-0" /> {nextEvent.local}</p>
              </div>

              <div className="shrink-0 relative">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center min-w-[150px]">
                  <p className="text-[10px] uppercase font-bold text-indigo-200">Data de Início</p>
                  <p className="text-lg font-extrabold mt-1">
                    {new Date(nextEvent.data_inicio).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                  </p>
                  <p className="text-[10px] text-indigo-100 mt-0.5">
                    às {new Date(nextEvent.data_inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}h
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: AGENDA */}
          {activeTab === 'agenda' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Minha Agenda</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Veja os eventos e escalas em que você foi confirmado.</p>
                </div>
              </div>
              
              <CalendarView events={events} onEventClick={(e) => setSelectedEvent(e)} />
            </div>
          )}

          {/* TAB CONTENT: AUSENCIAS (FÉRIAS/LICENÇA) */}
          {activeTab === 'ausencias' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Form to Request / Add Leave */}
              <div className="xl:col-span-1 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm self-start">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Cadastrar Período de Ausência</h3>
                <p className="text-xs text-slate-400">
                  Cadastre suas férias ou licenças médicas para que os gestores saibam que você estará indisponível e evitem conflitos na escala.
                </p>

                {formError && (
                  <div className="p-3 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl">
                    {formError}
                  </div>
                )}
                {formSuccess && (
                  <div className="p-3 text-xs text-green-600 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 rounded-xl">
                    {formSuccess}
                  </div>
                )}

                <form onSubmit={handleCreateLeave} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Data de Início</label>
                    <input
                      type="date"
                      required
                      value={leaveStart}
                      onChange={(e) => setLeaveStart(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Data de Término</label>
                    <input
                      type="date"
                      required
                      value={leaveEnd}
                      onChange={(e) => setLeaveEnd(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Motivo / Tipo</label>
                    <select
                      value={leaveReason}
                      onChange={(e) => setLeaveReason(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="Férias">Férias</option>
                      <option value="Afastamento Médico">Afastamento Médico</option>
                      <option value="Folga Compensatória">Folga Compensatória</option>
                      <option value="Licença Pessoal">Licença Pessoal</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs transition shadow flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Registrar Ausência
                  </button>
                </form>
              </div>

              {/* List of leaves */}
              <div className="xl:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Meus Períodos Cadastrados</h3>
                
                <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-[450px]">
                  {afastamentos.map(leave => (
                    <div key={leave.id} className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                          {leave.motivo}
                        </span>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-2">
                          {new Date(leave.data_inicio).toLocaleDateString('pt-BR')} até {new Date(leave.data_fim).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteLeave(leave.id)}
                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition"
                        title="Deletar Período"
                      >
                        <Trash className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  ))}
                  {afastamentos.length === 0 && (
                    <div className="text-center py-20 text-xs text-slate-400">Nenhum afastamento ou férias cadastrados.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: MESSAGES CHAT */}
          {activeTab === 'mensagens' && (
            <ChatView />
          )}

          {/* TAB CONTENT: MEU PERFIL */}
          {activeTab === 'perfil' && (
            <div className="max-w-xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-6 shadow-sm">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Configurações de Perfil</h3>

              {profileError && (
                <div className="p-3 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl">
                  {profileError}
                </div>
              )}
              {profileSuccess && (
                <div className="p-3 text-xs text-green-600 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 rounded-xl">
                  {profileSuccess}
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Nome Completo</label>
                  <input
                    type="text"
                    disabled
                    value={user.nome}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/40 text-slate-400 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">E-mail Corporativo</label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/40 text-slate-400 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Número do WhatsApp</label>
                  <input
                    type="text"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="+55 18 99717-0772"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Nova Senha (deixe em branco para não alterar)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      value={profilePass}
                      onChange={(e) => setProfilePass(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs transition shadow"
                >
                  Salvar Alterações
                </button>
              </form>
            </div>
          )}

        </main>
      </div>

      {/* EVENT DETAILED DIALOG MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setSelectedEvent(null)} />
          
          {/* Dialog Container */}
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto z-10 animate-scaleUp">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
              <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">Detalhes da Escala</h3>
              <button 
                onClick={() => setSelectedEvent(null)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-xs">
              <div>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider text-[10px]">
                  {selectedEvent.tipo}
                </span>
                <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-100 mt-2">{selectedEvent.nome}</h4>
                {selectedEvent.descricao && (
                  <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{selectedEvent.descricao}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-slate-400 font-semibold uppercase text-[9px] tracking-wider">Início</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300 mt-1">
                    {new Date(selectedEvent.data_inicio).toLocaleString('pt-BR')}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold uppercase text-[9px] tracking-wider">Término</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300 mt-1">
                    {new Date(selectedEvent.data_fim).toLocaleString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <MapPin className="w-4.5 h-4.5 text-slate-400" />
                  <div>
                    <p className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Local do Compromisso</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-200 mt-0.5">{selectedEvent.local}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <User className="w-4.5 h-4.5 text-slate-400" />
                  <div>
                    <p className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Organizado por</p>
                    <p className="font-semibold text-slate-700 dark:text-slate-200 mt-0.5">{selectedEvent.criador?.nome || 'Gestor'}</p>
                  </div>
                </div>
              </div>

              {/* Resources Allocated */}
              {selectedEvent.recursos?.length > 0 && (
                <div className="space-y-2">
                  <h5 className="font-bold text-slate-400 uppercase text-[9px] tracking-wider flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5" /> Recursos Escalados
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEvent.recursos.map(res => (
                      <span key={res.id} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg font-medium border border-slate-200/20">
                        {res.nome} ({res.tipo})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Entire Team Scale */}
              {selectedEvent.colaboradores?.length > 0 && (
                <div className="space-y-2">
                  <h5 className="font-bold text-slate-400 uppercase text-[9px] tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Equipe Escalada para o Evento
                  </h5>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/50 max-h-[150px] overflow-y-auto border border-slate-100 dark:border-slate-800/80 rounded-2xl p-3 bg-slate-50/50 dark:bg-slate-950/20">
                    {selectedEvent.colaboradores.map(c => (
                      <div key={c.id} className="py-2 flex items-center justify-between">
                        <span className={`font-semibold ${c.id === user.id ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-700 dark:text-slate-300'}`}>
                          {c.nome} {c.id === user.id && '(Você)'}
                        </span>
                        <span className="text-[10px] text-green-600 dark:text-green-400 font-bold bg-green-500/10 px-2 py-0.5 rounded-full">
                          Escalado
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
