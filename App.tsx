
import React, { useState, useEffect } from 'react';
import { ViewMode, Evaluation } from './types';
import { MEETINGS, ICONS } from './constants';
import MeetingForm from './components/MeetingForm';
import AdminDashboard from './components/AdminDashboard';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.USER);
  const [activeMeeting, setActiveMeeting] = useState<number>(1);
  const [submitted, setSubmitted] = useState(false);

  const handleSuccess = () => {
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => { setViewMode(ViewMode.USER); setSubmitted(false); }}
          >
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <ICONS.Heart className="w-6 h-6" />
            </div>
            <span className="font-bold text-slate-900 hidden sm:block">Encontro de Casais</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { setViewMode(ViewMode.USER); setSubmitted(false); }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                viewMode === ViewMode.USER ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Presença
            </button>
            <button
              onClick={() => setViewMode(ViewMode.ADMIN)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                viewMode === ViewMode.ADMIN ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ICONS.Shield className="w-4 h-4" />
              Painel Admin
            </button>
          </div>
        </div>
      </nav>

      <main className="py-8">
        {viewMode === ViewMode.USER ? (
          submitted ? (
            <div className="max-w-md mx-auto text-center p-8 animate-fade-in">
              <div className="bg-white rounded-2xl shadow-xl p-10 border border-green-100">
                <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                  <ICONS.Check className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Presença Confirmada!</h2>
                <p className="text-slate-500 mb-8">Obrigado pela sua participação e pelo seu feedback. Que Deus abençoe seu casamento!</p>
                <button
                  onClick={resetForm}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all"
                >
                  Voltar ao Início
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-fade-in">
              <div className="max-w-2xl mx-auto text-center px-4">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Presença & Feedback</h1>
                <p className="text-lg text-slate-600">Selecione o encontro atual para registrar sua jornada.</p>
              </div>

              <div className="max-w-2xl mx-auto flex flex-col sm:flex-row justify-center gap-2 p-2 bg-white rounded-2xl shadow-md border border-slate-200">
                {MEETINGS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setActiveMeeting(m.id); resetForm(); }}
                    className={`flex-1 py-4 px-4 rounded-xl text-sm font-bold transition-all flex flex-col items-center gap-1 ${
                      activeMeeting === m.id 
                        ? 'bg-indigo-600 text-white shadow-lg scale-105 z-10' 
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <span>{m.title}</span>
                    <span className={`text-[10px] uppercase opacity-70 ${activeMeeting === m.id ? 'text-indigo-100' : 'text-slate-400'}`}>Check-in</span>
                  </button>
                ))}
              </div>

              <MeetingForm meetingId={activeMeeting} onSuccess={handleSuccess} />
            </div>
          )
        ) : (
          <AdminDashboard />
        )}
      </main>

      <footer className="py-10 text-center text-slate-400 text-sm border-t border-slate-200 bg-white">
        <p>© 2024 Encontro de Casais • Gestão de Presença & Fé</p>
      </footer>
    </div>
  );
};

export default App;
