import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, User, Search, RefreshCw, MessageSquare } from 'lucide-react';

export default function ChatView() {
  const { user, apiFetch } = useAuth();
  const [contacts, setContacts] = useState({ gestores: [], colaboradores: [] });
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    if (selectedContact) {
      fetchConversation(selectedContact.id, selectedContact.type);
      
      // Set up polling interval to fetch new messages every 5 seconds
      const interval = setInterval(() => {
        fetchConversation(selectedContact.id, selectedContact.type, true);
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [selectedContact]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchContacts = async () => {
    setLoadingContacts(true);
    try {
      const data = await apiFetch('/mensagens/contacts');
      setContacts(data);
    } catch (error) {
      console.error('Erro ao buscar contatos:', error);
    } finally {
      setLoadingContacts(false);
    }
  };

  const fetchConversation = async (contactId, contactType, silent = false) => {
    if (!silent) setLoadingHistory(true);
    try {
      const data = await apiFetch(`/mensagens/conversation?contactId=${contactId}&contactType=${contactType}`);
      setMessages(data);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    } finally {
      if (!silent) setLoadingHistory(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedContact) return;

    try {
      const newMsg = await apiFetch('/mensagens', {
        method: 'POST',
        body: JSON.stringify({
          destinatario_id: selectedContact.id,
          destinatario_tipo: selectedContact.type,
          texto: text
        })
      });
      setMessages(prev => [...prev, newMsg]);
      setText('');
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    }
  };

  // Filter contacts by search query
  const allContacts = [
    ...contacts.gestores.map(g => ({ ...g, displayRole: 'Gestor' })),
    ...contacts.colaboradores.map(c => ({ ...c, displayRole: 'Colaborador' }))
  ].filter(c => c.id !== user.id || c.type !== user.role); // Exclude logged user

  const filteredContacts = allContacts.filter(c => 
    c.nome.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm rounded-3xl overflow-hidden h-[600px] shadow-sm">
      
      {/* Left Column: Contacts List */}
      <div className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full bg-white/20 dark:bg-slate-900/20">
        
        {/* Search Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">Mensagens</h3>
            <button 
              onClick={fetchContacts}
              disabled={loadingContacts}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 transition"
              title="Atualizar Contatos"
            >
              <RefreshCw className={`w-4 h-4 ${loadingContacts ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 w-4 h-4 my-auto" />
            <input
              type="text"
              placeholder="Buscar contato..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-950 text-slate-800 dark:text-slate-200"
            />
          </div>
        </div>

        {/* Contacts Stream */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-900/50">
          {filteredContacts.map(contact => {
            const isSelected = selectedContact?.id === contact.id && selectedContact?.type === contact.type;
            return (
              <div
                key={`${contact.type}-${contact.id}`}
                onClick={() => setSelectedContact(contact)}
                className={`flex items-center gap-3 p-3.5 cursor-pointer transition-colors ${
                  isSelected 
                    ? 'bg-indigo-500/10 border-l-4 border-indigo-600 dark:border-indigo-400' 
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 border border-slate-300/30 dark:border-slate-700/30">
                  <User className="w-5 h-5 text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-xs text-slate-700 dark:text-slate-300 truncate">{contact.nome}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{contact.displayRole}</p>
                </div>
              </div>
            );
          })}
          {filteredContacts.length === 0 && (
            <div className="text-center py-12 text-xs text-slate-400">Nenhum contato encontrado.</div>
          )}
        </div>
      </div>

      {/* Right Column: Chat Room */}
      <div className="flex-1 flex flex-col h-full bg-slate-50/20 dark:bg-slate-950/10">
        {selectedContact ? (
          <>
            {/* Chat Room Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/20 dark:bg-slate-900/20 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center border border-indigo-500/20">
                <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{selectedContact.nome}</h4>
                <p className="text-[10px] text-slate-400">{selectedContact.displayRole} • WhatsApp: {selectedContact.whatsapp}</p>
              </div>
            </div>

            {/* Chat Room Messages List */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/30 dark:bg-slate-950/20">
              {messages.map(msg => {
                const isSentByMe = msg.remetente_id === user.id && msg.remetente_tipo === user.role;
                return (
                  <div key={msg.id} className={`flex ${isSentByMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                      isSentByMe
                        ? 'bg-indigo-600 text-white rounded-tr-none'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800'
                    }`}>
                      <p>{msg.texto}</p>
                      <span className={`block text-[9px] text-right mt-1.5 ${isSentByMe ? 'text-white/60' : 'text-slate-400'}`}>
                        {new Date(msg.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
              {messages.length === 0 && !loadingHistory && (
                <div className="text-center py-20 text-xs text-slate-400">Comece a conversa enviando uma mensagem.</div>
              )}
            </div>

            {/* Chat Room Input Bar */}
            <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 flex items-center gap-3">
              <input
                type="text"
                placeholder="Escreva uma mensagem..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
            <div className="p-4 bg-indigo-500/10 rounded-full mb-3 text-indigo-500">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">Nenhuma Conversa Selecionada</h4>
            <p className="text-xs text-slate-400 text-center mt-1 max-w-xs">
              Escolha um contato na lista ao lado para trocar avisos, tirar dúvidas de escala ou sinalizar indisponibilidade.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
