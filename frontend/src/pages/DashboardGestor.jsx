import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import CalendarView from '../components/CalendarView';
import ChatView from '../components/ChatView';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Package,
  Inbox,
  MessageSquare,
  UserCheck,
  LogOut,
  Moon,
  Sun,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  XCircle,
  MapPin,
  Clock,
  Sparkles,
  Search,
  Check,
  Lock,
  Menu,
  X
} from 'lucide-react';

export default function DashboardGestor() {
  const { user, logout, apiFetch, darkMode, setDarkMode } = useAuth();
  const [activeTab, setActiveTab] = useState('resumo');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Data States
  const [gestores, setGestores] = useState([]);
  const [colaboradores, setColaboradores] = useState([]);
  const [recursos, setRecursos] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [solicitacoes, setSolicitacoes] = useState([]);

  // Active Event Modal Details
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Form Modals / States
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventFormId, setEventFormId] = useState(null); // null for create, id for edit
  const [eventForm, setEventForm] = useState({
    nome: '', tipo: 'Simpósio', descricao: '', local: '',
    data_inicio: '', data_fim: '', colaboradorIds: [], recursoIds: []
  });

  const [showColabModal, setShowColabModal] = useState(false);
  const [colabFormId, setColabFormId] = useState(null);
  const [colabForm, setColabForm] = useState({
    nome: '', email: '', whatsapp: '', senha: '', gestor_id: user.id, status: 'Ativo'
  });

  const [showRecursoModal, setShowRecursoModal] = useState(false);
  const [recursoFormId, setRecursoFormId] = useState(null);
  const [recursoForm, setRecursoForm] = useState({
    nome: '', tipo: 'Veículo', descricao: '', status: 'Disponível'
  });

  const [showGestorModal, setShowGestorModal] = useState(false);
  const [gestorFormId, setGestorFormId] = useState(null);
  const [gestorForm, setGestorForm] = useState({
    nome: '', email: '', whatsapp: '', senha: ''
  });

  // Alert/Message States
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Searches
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const g = await apiFetch('/gestores');
      setGestores(g);

      const c = await apiFetch('/colaboradores');
      setColaboradores(c);

      const r = await apiFetch('/recursos');
      setRecursos(r);

      const e = await apiFetch('/eventos');
      setEventos(e);

      const s = await apiFetch('/solicitacoes');
      setSolicitacoes(s);
    } catch (err) {
      console.error('Erro ao buscar dados:', err);
    }
  };

  const handleResponseRequest = async (id, status, observacao = '') => {
    try {
      await apiFetch(`/solicitacoes/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status, observacao })
      });
      setSuccessMessage(`Solicitação respondida como ${status.toLowerCase()}!`);
      fetchData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      alert(err.message || 'Erro ao processar solicitação.');
    }
  };

  // --- CRUD EVENTOS ---
  const handleOpenEventCreate = () => {
    setEventFormId(null);
    setEventForm({
      nome: '', tipo: 'Simpósio', descricao: '', local: '',
      data_inicio: '', data_fim: '', colaboradorIds: [], recursoIds: []
    });
    setErrorMessage('');
    setShowEventModal(true);
  };

  const handleOpenEventEdit = (evt) => {
    setEventFormId(evt.id);
    // Format dates to datetime-local format
    const formatToDatetimeLocal = (dateStr) => {
      const d = new Date(dateStr);
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    setEventForm({
      nome: evt.nome,
      tipo: evt.tipo,
      descricao: evt.descricao || '',
      local: evt.local,
      data_inicio: formatToDatetimeLocal(evt.data_inicio),
      data_fim: formatToDatetimeLocal(evt.data_fim),
      colaboradorIds: evt.colaboradores.map(c => c.id),
      recursoIds: evt.recursos.map(r => r.id)
    });
    setErrorMessage('');
    setShowEventModal(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      if (eventFormId) {
        // Edit
        await apiFetch(`/eventos/${eventFormId}`, {
          method: 'PUT',
          body: JSON.stringify(eventForm)
        });
        setSuccessMessage('Evento atualizado com sucesso!');
      } else {
        // Create
        await apiFetch('/eventos', {
          method: 'POST',
          body: JSON.stringify(eventForm)
        });
        setSuccessMessage('Evento criado com sucesso! Lembretes disparados por e-mail e WhatsApp.');
      }
      setShowEventModal(false);
      fetchData();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Deseja realmente excluir este evento? Esta ação apagará todas as escalas correspondentes.')) return;
    try {
      await apiFetch(`/eventos/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- CRUD COLABORADORES ---
  const handleOpenColabCreate = () => {
    setColabFormId(null);
    setColabForm({ nome: '', email: '', whatsapp: '', senha: '', gestor_id: user.id, status: 'Ativo' });
    setErrorMessage('');
    setShowColabModal(true);
  };

  const handleOpenColabEdit = (colab) => {
    setColabFormId(colab.id);
    setColabForm({
      nome: colab.nome,
      email: colab.email,
      whatsapp: colab.whatsapp,
      senha: '',
      gestor_id: colab.gestor_id,
      status: colab.status
    });
    setErrorMessage('');
    setShowColabModal(true);
  };

  const handleSaveColab = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      if (colabFormId) {
        await apiFetch(`/colaboradores/${colabFormId}`, {
          method: 'PUT',
          body: JSON.stringify(colabForm)
        });
      } else {
        if (!colabForm.senha) throw new Error('A senha de acesso é obrigatória para novos colaboradores.');
        await apiFetch('/colaboradores', {
          method: 'POST',
          body: JSON.stringify(colabForm)
        });
      }
      setShowColabModal(false);
      fetchData();
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleDeleteColab = async (id) => {
    if (!window.confirm('Deseja deletar este colaborador?')) return;
    try {
      await apiFetch(`/colaboradores/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- CRUD RECURSOS ---
  const handleOpenRecursoCreate = () => {
    setRecursoFormId(null);
    setRecursoForm({ nome: '', tipo: 'Veículo', descricao: '', status: 'Disponível' });
    setErrorMessage('');
    setShowRecursoModal(true);
  };

  const handleOpenRecursoEdit = (res) => {
    setRecursoFormId(res.id);
    setRecursoForm({
      nome: res.nome,
      tipo: res.tipo,
      descricao: res.descricao || '',
      status: res.status
    });
    setErrorMessage('');
    setShowRecursoModal(true);
  };

  const handleSaveRecurso = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      if (recursoFormId) {
        await apiFetch(`/recursos/${recursoFormId}`, {
          method: 'PUT',
          body: JSON.stringify(recursoForm)
        });
      } else {
        await apiFetch('/recursos', {
          method: 'POST',
          body: JSON.stringify(recursoForm)
        });
      }
      setShowRecursoModal(false);
      fetchData();
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleDeleteRecurso = async (id) => {
    if (!window.confirm('Deseja deletar este recurso?')) return;
    try {
      await apiFetch(`/recursos/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- CRUD GESTORES ---
  const handleOpenGestorCreate = () => {
    setGestorFormId(null);
    setGestorForm({ nome: '', email: '', whatsapp: '', senha: '' });
    setErrorMessage('');
    setShowGestorModal(true);
  };

  const handleOpenGestorEdit = (gest) => {
    setGestorFormId(gest.id);
    setGestorForm({
      nome: gest.nome,
      email: gest.email,
      whatsapp: gest.whatsapp,
      senha: ''
    });
    setErrorMessage('');
    setShowGestorModal(true);
  };

  const handleSaveGestor = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      if (gestorFormId) {
        await apiFetch(`/gestores/${gestorFormId}`, {
          method: 'PUT',
          body: JSON.stringify(gestorForm)
        });
      } else {
        if (!gestorForm.senha) throw new Error('Senha obrigatória para novos gestores.');
        await apiFetch('/gestores', {
          method: 'POST',
          body: JSON.stringify(gestorForm)
        });
      }
      setShowGestorModal(false);
      fetchData();
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleDeleteGestor = async (id) => {
    if (id === user.id) return alert('Você não pode excluir sua própria conta.');
    if (!window.confirm('Deseja deletar este gestor?')) return;
    try {
      await apiFetch(`/gestores/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Helpers for multi-select checklists in Event Form
  const toggleColabInForm = (colabId) => {
    setEventForm(prev => {
      const list = [...prev.colaboradorIds];
      const idx = list.indexOf(colabId);
      if (idx > -1) list.splice(idx, 1);
      else list.push(colabId);
      return { ...prev, colaboradorIds: list };
    });
  };

  const toggleRecursoInForm = (recursoId) => {
    setEventForm(prev => {
      const list = [...prev.recursoIds];
      const idx = list.indexOf(recursoId);
      if (idx > -1) list.splice(idx, 1);
      else list.push(recursoId);
      return { ...prev, recursoIds: list };
    });
  };

  // Requests statistics
  const pendingRequestsReceived = solicitacoes.filter(s => s.gestor_dono_id === user.id && s.status === 'Pendente');
  const pendingRequestsSent = solicitacoes.filter(s => s.gestor_solicitante_id === user.id && s.status === 'Pendente');

  const menuItems = [
    { id: 'resumo', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'agenda', label: 'Agenda Visual', icon: Calendar },
    { id: 'solicitacoes', label: 'Solicitações', icon: Inbox, badge: pendingRequestsReceived.length },
    { id: 'colaboradores', label: 'Colaboradores', icon: Users },
    { id: 'recursos', label: 'Recursos', icon: Package },
    { id: 'gestores', label: 'Gestores/Líderes', icon: UserCheck },
    { id: 'mensagens', label: 'Mensagens', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex w-72 flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0">
        
        {/* Brand */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold text-lg">
            E
          </div>
          <div>
            <h2 className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-100">Escala Corporativa</h2>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Gestor Painel</p>
          </div>
        </div>

        {/* User Card */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
          <h4 className="font-bold text-xs truncate text-slate-700 dark:text-slate-300">{user.nome}</h4>
          <p className="text-[10px] text-slate-400 truncate mt-0.5">{user.email}</p>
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
                className={`w-full flex items-center justify-between px-4.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 dark:shadow-none'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isActive ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white animate-pulse'}`}>
                    {item.badge}
                  </span>
                )}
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
            <span className="font-extrabold text-sm bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Escala Admin</span>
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
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            
            <div className="relative w-72 max-w-sm bg-white dark:bg-slate-900 h-full p-6 flex flex-col border-r border-slate-200 dark:border-slate-800 z-40 animate-slideRight">
              <div className="flex items-center justify-between mb-8">
                <span className="font-extrabold text-sm text-indigo-600">Menu</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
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
                      className={`w-full flex items-center justify-between px-4.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 ${
                        isActive ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-3.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        {item.label}
                      </span>
                      {item.badge > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-red-500 text-white font-bold">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold transition"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </button>
            </div>
          </div>
        )}

        {/* Content Container */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">

          {/* Toast Alert Success */}
          {successMessage && (
            <div className="p-4 mb-4 text-xs font-bold text-green-700 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/50 rounded-2xl animate-fadeIn">
              {successMessage}
            </div>
          )}

          {/* TAB CONTENT: RESUMO */}
          {activeTab === 'resumo' && (
            <div className="space-y-6">
              
              {/* Widgets Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                
                {/* Colaboradores widget */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl flex items-center gap-4 shadow-sm">
                  <div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Colaboradores</span>
                    <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">{colaboradores.length}</p>
                  </div>
                </div>

                {/* Recursos widget */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl flex items-center gap-4 shadow-sm">
                  <div className="p-3.5 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Recursos</span>
                    <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">{recursos.length}</p>
                  </div>
                </div>

                {/* Eventos widget */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl flex items-center gap-4 shadow-sm">
                  <div className="p-3.5 rounded-2xl bg-pink-500/10 text-pink-600 dark:text-pink-400">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Eventos</span>
                    <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">{eventos.length}</p>
                  </div>
                </div>

                {/* Solicitações recebidas widget */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl flex items-center gap-4 shadow-sm">
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Inbox className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Solicitações Pendentes</span>
                    <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">{pendingRequestsReceived.length}</p>
                  </div>
                </div>

              </div>

              {/* Quick Actions & Events List */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                
                {/* Upcoming Events List */}
                <div className="xl:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Próximos Eventos</h3>
                    <button 
                      onClick={handleOpenEventCreate}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition"
                    >
                      <Plus className="w-4 h-4" /> Novo Evento
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-[450px]">
                    {eventos.map(evt => {
                      const colabsCount = evt.colaboradores?.length || 0;
                      const resCount = evt.recursos?.length || 0;
                      return (
                        <div key={evt.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div className="space-y-1">
                            <span className="inline-flex px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[9px] font-bold uppercase tracking-wider">
                              {evt.tipo}
                            </span>
                            <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">{evt.nome}</h4>
                            <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {evt.local}</p>
                          </div>

                          <div className="flex items-center gap-4.5">
                            <div className="text-right">
                              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                {new Date(evt.data_inicio).toLocaleDateString('pt-BR')}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{colabsCount} escalados • {resCount} recursos</p>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenEventEdit(evt)}
                                className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-500 transition"
                                title="Editar Evento"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteEvent(evt.id)}
                                className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition"
                                title="Deletar Evento"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {eventos.length === 0 && (
                      <div className="text-center py-20 text-xs text-slate-400">Nenhum evento cadastrado.</div>
                    )}
                  </div>
                </div>

                {/* Quick Info & Notifications panel */}
                <div className="xl:col-span-1 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl space-y-4 shadow-sm">
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Solicitações de Empréstimo</h3>
                  <p className="text-xs text-slate-400">
                    Aqui você vê os pedidos de outros gestores para alocar membros do seu time, ou o andamento dos seus pedidos.
                  </p>
                  
                  <div className="space-y-4 overflow-y-auto max-h-[400px]">
                    
                    {/* Received requests list */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Recebidas ({pendingRequestsReceived.length})</h4>
                      {pendingRequestsReceived.map(req => (
                        <div key={req.id} className="p-3.5 bg-slate-50 dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl space-y-3 text-xs">
                          <div>
                            <p className="font-bold text-slate-700 dark:text-slate-300">Liberação de: {req.colaborador?.nome}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Solicitante: {req.solicitante?.nome}</p>
                            <p className="text-[10px] text-slate-400">Evento: {req.evento?.nome} ({new Date(req.evento?.data_inicio).toLocaleDateString('pt-BR')})</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleResponseRequest(req.id, 'Aprovado')}
                              className="flex-1 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold text-[10px] uppercase tracking-wide transition flex items-center justify-center gap-1"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Liberar
                            </button>
                            <button
                              onClick={() => handleResponseRequest(req.id, 'Recusado')}
                              className="flex-1 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold text-[10px] uppercase tracking-wide transition flex items-center justify-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Recusar
                            </button>
                          </div>
                        </div>
                      ))}
                      {pendingRequestsReceived.length === 0 && (
                        <p className="text-[11px] text-slate-400 italic">Nenhum pedido pendente para aprovação.</p>
                      )}
                    </div>

                    {/* Sent requests list */}
                    <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Enviadas Pendentes ({pendingRequestsSent.length})</h4>
                      {pendingRequestsSent.map(req => (
                        <div key={req.id} className="p-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl text-[11px]">
                          <p className="font-bold text-slate-700 dark:text-slate-300">Colaborador: {req.colaborador?.nome}</p>
                          <p className="text-[10px] text-slate-400">Líder Cedente: {req.dono?.nome}</p>
                          <p className="text-[10px] text-slate-400">Evento: {req.evento?.nome}</p>
                        </div>
                      ))}
                      {pendingRequestsSent.length === 0 && (
                        <p className="text-[11px] text-slate-400 italic">Nenhuma solicitação enviada pendente.</p>
                      )}
                    </div>

                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB CONTENT: AGENDA */}
          {activeTab === 'agenda' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Agenda Corporativa</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Visão global dos eventos e alocações de equipes.</p>
                </div>
                <button 
                  onClick={handleOpenEventCreate}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" /> Novo Evento
                </button>
              </div>

              <CalendarView events={eventos} onEventClick={(e) => setSelectedEvent(e)} />
            </div>
          )}

          {/* TAB CONTENT: SOLICITACOES HISTORICO */}
          {activeTab === 'solicitacoes' && (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
              <h1 className="text-xl font-bold tracking-tight">Histórico de Solicitações</h1>
              
              <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-950/40 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Colaborador</th>
                      <th className="p-4">Líder Cedente</th>
                      <th className="p-4">Líder Solicitante</th>
                      <th className="p-4">Evento</th>
                      <th className="p-4">Data Início</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Observações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {solicitacoes.map(req => (
                      <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="p-4 font-bold">{req.colaborador?.nome}</td>
                        <td className="p-4">{req.dono?.nome}</td>
                        <td className="p-4">{req.solicitante?.nome}</td>
                        <td className="p-4">{req.evento?.nome}</td>
                        <td className="p-4">{new Date(req.evento?.data_inicio).toLocaleDateString('pt-BR')}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            req.status === 'Aprovado' ? 'bg-green-500/10 text-green-600 dark:text-green-400' :
                            req.status === 'Recusado' ? 'bg-red-500/10 text-red-600 dark:text-red-400' :
                            'bg-amber-500/10 text-amber-600 dark:text-amber-400 animate-pulse'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 italic max-w-xs truncate">{req.observacao || '-'}</td>
                      </tr>
                    ))}
                    {solicitacoes.length === 0 && (
                      <tr>
                        <td colSpan="7" className="p-8 text-center text-slate-400">Nenhuma solicitação registrada.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB CONTENT: COLABORADORES CRUD */}
          {activeTab === 'colaboradores' && (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Gestão de Colaboradores</h1>
                  <p className="text-xs text-slate-400">Cadastre e gerencie a equipe que será escalada para os eventos.</p>
                </div>
                <button
                  onClick={handleOpenColabCreate}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" /> Novo Colaborador
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-950/40 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Nome</th>
                      <th className="p-4">E-mail</th>
                      <th className="p-4">WhatsApp</th>
                      <th className="p-4">Líder/Gestor</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {colaboradores.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="p-4 font-bold">{c.nome}</td>
                        <td className="p-4">{c.email}</td>
                        <td className="p-4">{c.whatsapp}</td>
                        <td className="p-4 text-indigo-600 dark:text-indigo-400 font-semibold">{c.gestor?.nome || 'Não definido'}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === 'Ativo' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="p-4 text-right flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenColabEdit(c)}
                            className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-slate-500 transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteColab(c.id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB CONTENT: RECURSOS CRUD */}
          {activeTab === 'recursos' && (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Gestão de Recursos</h1>
                  <p className="text-xs text-slate-400">Insira veículos, equipamentos comuns ou insumos compartilhados pelas equipes.</p>
                </div>
                <button
                  onClick={handleOpenRecursoCreate}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" /> Novo Recurso
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-950/40 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Nome</th>
                      <th className="p-4">Tipo</th>
                      <th className="p-4">Descrição</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {recursos.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="p-4 font-bold">{r.nome}</td>
                        <td className="p-4">{r.tipo}</td>
                        <td className="p-4 text-slate-400 italic max-w-xs truncate">{r.descricao || '-'}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.status === 'Disponível' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="p-4 text-right flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenRecursoEdit(r)}
                            className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-slate-500 transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRecurso(r.id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB CONTENT: GESTORES CRUD */}
          {activeTab === 'gestores' && (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Gestores & Líderes de Eventos</h1>
                  <p className="text-xs text-slate-400">Cadastre os líderes de cada setor ou equipe para habilitar o fluxo de solicitações.</p>
                </div>
                <button
                  onClick={handleOpenGestorCreate}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" /> Novo Gestor
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-950/40 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Nome</th>
                      <th className="p-4">E-mail</th>
                      <th className="p-4">WhatsApp</th>
                      <th className="p-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {gestores.map(g => (
                      <tr key={g.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="p-4 font-bold">{g.nome}</td>
                        <td className="p-4">{g.email}</td>
                        <td className="p-4">{g.whatsapp}</td>
                        <td className="p-4 text-right flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenGestorEdit(g)}
                            className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-slate-500 transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteGestor(g.id)}
                            disabled={g.id === user.id}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB CONTENT: MESSAGES CHAT */}
          {activeTab === 'mensagens' && (
            <ChatView />
          )}

        </main>
      </div>

      {/* --- MODAL DIALOG: EVENT CREATE / EDIT --- */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowEventModal(false)} />
          
          <form onSubmit={handleSaveEvent} className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto z-10 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                {eventFormId ? 'Editar Evento' : 'Cadastrar Novo Evento'}
              </h3>
              <button type="button" onClick={() => setShowEventModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl">
                {errorMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Nome do Evento</label>
                <input
                  type="text" required value={eventForm.nome}
                  onChange={(e) => setEventForm(prev => ({ ...prev, nome: e.target.value }))}
                  placeholder="Ex: Simpósio de Medicina e Estética"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Tipo de Evento</label>
                <select
                  value={eventForm.tipo}
                  onChange={(e) => setEventForm(prev => ({ ...prev, tipo: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Simpósio">Simpósio</option>
                  <option value="Feira de Negócios">Feira de Negócios</option>
                  <option value="Viagem de Incentivo">Viagem de Incentivo</option>
                  <option value="Jantar Corporativo">Jantar Corporativo</option>
                  <option value="Corporativo Geral">Corporativo Geral</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Data/Hora Início</label>
                <input
                  type="datetime-local" required value={eventForm.data_inicio}
                  onChange={(e) => setEventForm(prev => ({ ...prev, data_inicio: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Data/Hora Fim</label>
                <input
                  type="datetime-local" required value={eventForm.data_fim}
                  onChange={(e) => setEventForm(prev => ({ ...prev, data_fim: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-slate-400 mb-1">Local / Endereço</label>
                <input
                  type="text" required value={eventForm.local}
                  onChange={(e) => setEventForm(prev => ({ ...prev, local: e.target.value }))}
                  placeholder="Ex: Sheraton Hotel, São Paulo"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-slate-400 mb-1">Descrição Detalhada</label>
                <textarea
                  value={eventForm.descricao} rows="2"
                  onChange={(e) => setEventForm(prev => ({ ...prev, descricao: e.target.value }))}
                  placeholder="Instruções de logística, hotéis, etc..."
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Checkbox selector for collaborators */}
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-400 mb-2">Escalar Colaboradores</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-slate-100 dark:border-slate-800 rounded-xl p-3 bg-slate-50/30 dark:bg-slate-950/10 max-h-40 overflow-y-auto">
                  {colaboradores.map(c => {
                    const isChecked = eventForm.colaboradorIds.includes(c.id);
                    const isOwnTeam = c.gestor_id === user.id;
                    return (
                      <div 
                        key={c.id} 
                        onClick={() => toggleColabInForm(c.id)}
                        className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between transition ${
                          isChecked 
                            ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 dark:text-indigo-400' 
                            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-850 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-semibold truncate text-[11px]">{c.nome}</p>
                          <p className="text-[9px] text-slate-400 mt-0.5 truncate">
                            {isOwnTeam ? 'Sua Equipe' : `Líder: ${c.gestor?.nome || 'Outro'}`}
                          </p>
                        </div>
                        {isChecked && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Checkbox selector for Resources */}
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-400 mb-2">Alocar Recursos (Carros/Equipamentos)</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-slate-100 dark:border-slate-800 rounded-xl p-3 bg-slate-50/30 dark:bg-slate-950/10 max-h-40 overflow-y-auto">
                  {recursos.map(r => {
                    const isChecked = eventForm.recursoIds.includes(r.id);
                    return (
                      <div 
                        key={r.id} 
                        onClick={() => toggleRecursoInForm(r.id)}
                        className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between transition ${
                          isChecked 
                            ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 dark:text-indigo-400' 
                            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-850 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-[11px]">{r.nome}</p>
                          <p className="text-[9px] text-slate-400 mt-0.5">{r.tipo} • {r.status}</p>
                        </div>
                        {isChecked && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button 
                type="button" onClick={() => setShowEventModal(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl hover:bg-slate-50 font-bold"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow"
              >
                Salvar Evento
              </button>
            </div>

          </form>
        </div>
      )}

      {/* --- MODAL DIALOG: COLABORADOR CREATE / EDIT --- */}
      {showColabModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowColabModal(false)} />
          
          <form onSubmit={handleSaveColab} className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-10 space-y-4">
            <h3 className="font-extrabold text-sm border-b border-slate-100 dark:border-slate-800 pb-3">
              {colabFormId ? 'Editar Colaborador' : 'Novo Colaborador'}
            </h3>

            {errorMessage && (
              <div className="p-3 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl">
                {errorMessage}
              </div>
            )}

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Nome Completo</label>
                <input
                  type="text" required value={colabForm.nome}
                  onChange={(e) => setColabForm(prev => ({ ...prev, nome: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">E-mail Corporativo</label>
                <input
                  type="email" required value={colabForm.email}
                  onChange={(e) => setColabForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">WhatsApp</label>
                <input
                  type="text" required value={colabForm.whatsapp}
                  onChange={(e) => setColabForm(prev => ({ ...prev, whatsapp: e.target.value }))}
                  placeholder="+55 18 99717-0772"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">
                  {colabFormId ? 'Nova Senha (deixe vazio para não alterar)' : 'Senha de Acesso'}
                </label>
                <input
                  type="password" required={!colabFormId} value={colabForm.senha}
                  onChange={(e) => setColabForm(prev => ({ ...prev, senha: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Líder / Gestor Responsável</label>
                <select
                  value={colabForm.gestor_id}
                  onChange={(e) => setColabForm(prev => ({ ...prev, gestor_id: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {gestores.map(g => (
                    <option key={g.id} value={g.id}>{g.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Status</label>
                <select
                  value={colabForm.status}
                  onChange={(e) => setColabForm(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Ativo">Ativo</option>
                  <option value="Inativo">Inativo</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={() => setShowColabModal(false)} className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl hover:bg-slate-50 font-bold text-xs">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow text-xs">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {/* --- MODAL DIALOG: RECURSO CREATE / EDIT --- */}
      {showRecursoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowRecursoModal(false)} />
          
          <form onSubmit={handleSaveRecurso} className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-10 space-y-4">
            <h3 className="font-extrabold text-sm border-b border-slate-100 dark:border-slate-800 pb-3">
              {recursoFormId ? 'Editar Recurso' : 'Novo Recurso'}
            </h3>

            {errorMessage && (
              <div className="p-3 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl">
                {errorMessage}
              </div>
            )}

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Nome do Recurso</label>
                <input
                  type="text" required value={recursoForm.nome}
                  onChange={(e) => setRecursoForm(prev => ({ ...prev, nome: e.target.value }))}
                  placeholder="Ex: Van Executiva Sprinter"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Tipo</label>
                <select
                  value={recursoForm.tipo}
                  onChange={(e) => setRecursoForm(prev => ({ ...prev, tipo: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Veículo">Veículo</option>
                  <option value="Equipamento">Equipamento</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Descrição</label>
                <textarea
                  value={recursoForm.descricao} rows="2"
                  onChange={(e) => setRecursoForm(prev => ({ ...prev, descricao: e.target.value }))}
                  placeholder="Placa, modelo, especificações técnicas..."
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Status</label>
                <select
                  value={recursoForm.status}
                  onChange={(e) => setRecursoForm(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Disponível">Disponível</option>
                  <option value="Manutenção">Manutenção</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={() => setShowRecursoModal(false)} className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl hover:bg-slate-50 font-bold text-xs">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow text-xs">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {/* --- MODAL DIALOG: GESTOR CREATE / EDIT --- */}
      {showGestorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowGestorModal(false)} />
          
          <form onSubmit={handleSaveGestor} className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-10 space-y-4">
            <h3 className="font-extrabold text-sm border-b border-slate-100 dark:border-slate-800 pb-3">
              {gestorFormId ? 'Editar Gestor/Líder' : 'Novo Gestor/Líder'}
            </h3>

            {errorMessage && (
              <div className="p-3 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl">
                {errorMessage}
              </div>
            )}

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Nome Completo</label>
                <input
                  type="text" required value={gestorForm.nome}
                  onChange={(e) => setGestorForm(prev => ({ ...prev, nome: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">E-mail Corporativo</label>
                <input
                  type="email" required value={gestorForm.email}
                  onChange={(e) => setGestorForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">WhatsApp</label>
                <input
                  type="text" required value={gestorForm.whatsapp}
                  onChange={(e) => setGestorForm(prev => ({ ...prev, whatsapp: e.target.value }))}
                  placeholder="+55 18 99717-0772"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">
                  {gestorFormId ? 'Nova Senha (deixe vazio para não alterar)' : 'Senha de Acesso'}
                </label>
                <input
                  type="password" required={!gestorFormId} value={gestorForm.senha}
                  onChange={(e) => setGestorForm(prev => ({ ...prev, senha: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={() => setShowGestorModal(false)} className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl hover:bg-slate-50 font-bold text-xs">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow text-xs">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {/* --- DETAILED DIALOG MODAL: EVENT DETAILS --- */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setSelectedEvent(null)} />
          
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto z-10 text-xs space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Detalhes do Evento</h3>
              <button onClick={() => setSelectedEvent(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider text-[9px]">{selectedEvent.tipo}</span>
              <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-100 mt-2">{selectedEvent.nome}</h4>
              {selectedEvent.descricao && <p className="text-slate-500 mt-1 leading-relaxed">{selectedEvent.descricao}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-slate-400 font-bold uppercase text-[9px]">Início</p>
                <p className="font-bold text-slate-700 dark:text-slate-300 mt-1">{new Date(selectedEvent.data_inicio).toLocaleString('pt-BR')}</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase text-[9px]">Término</p>
                <p className="font-bold text-slate-700 dark:text-slate-300 mt-1">{new Date(selectedEvent.data_fim).toLocaleString('pt-BR')}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400" /> <strong>Local:</strong> {selectedEvent.local}</p>
              <p className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> <strong>Criador:</strong> {selectedEvent.criador?.nome}</p>
            </div>

            {selectedEvent.recursos?.length > 0 && (
              <div className="space-y-1.5">
                <h5 className="font-bold text-slate-400 uppercase text-[9px]">Recursos Alocados</h5>
                <div className="flex flex-wrap gap-1.5">
                  {selectedEvent.recursos.map(r => (
                    <span key={r.id} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-medium border border-slate-200/20">{r.nome}</span>
                  ))}
                </div>
              </div>
            )}

            {selectedEvent.colaboradores?.length > 0 && (
              <div className="space-y-1.5">
                <h5 className="font-bold text-slate-400 uppercase text-[9px]">Equipe Alocada</h5>
                <div className="border border-slate-100 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/20 divide-y divide-slate-100 dark:divide-slate-800 max-h-40 overflow-y-auto">
                  {selectedEvent.colaboradores.map(c => (
                    <div key={c.id} className="py-2 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-700 dark:text-slate-300">{c.nome}</p>
                        <p className="text-[9px] text-slate-400">{c.email}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-green-500/10 text-green-600">Escalado</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedEvent.solicitacoes?.length > 0 && (
              <div className="space-y-1.5">
                <h5 className="font-bold text-slate-400 uppercase text-[9px]">Solicitações de Empréstimo Pendentes</h5>
                <div className="border border-slate-100 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/20 divide-y divide-slate-100 dark:divide-slate-800 max-h-40 overflow-y-auto">
                  {selectedEvent.solicitacoes.map(req => (
                    <div key={req.id} className="py-2 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-700 dark:text-slate-300">{req.colaborador?.nome}</p>
                        <p className="text-[9px] text-slate-400">Líder: {req.dono?.nome}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        req.status === 'Aprovado' ? 'bg-green-500/10 text-green-600' :
                        req.status === 'Recusado' ? 'bg-red-500/10 text-red-600' :
                        'bg-amber-500/10 text-amber-600'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
