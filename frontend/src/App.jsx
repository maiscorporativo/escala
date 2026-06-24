import React from 'react';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import DashboardGestor from './pages/DashboardGestor';
import DashboardColaborador from './pages/DashboardColaborador';
import { RefreshCw } from 'lucide-react';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-350">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-600 dark:text-indigo-400 mb-3" />
        <span className="text-xs font-bold uppercase tracking-wider">Carregando painel...</span>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return user.role === 'gestor' ? <DashboardGestor /> : <DashboardColaborador />;
}

export default App;
