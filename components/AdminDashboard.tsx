
import React, { useEffect, useState } from 'react';
import { storageService } from '../services/storageService';
import { aiService } from '../services/aiService';
import { Couple, Evaluation } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ICONS, MEETINGS } from '../constants';

const AdminDashboard: React.FC = () => {
  const [couples, setCouples] = useState<Couple[]>([]);
  const [aiSummary, setAiSummary] = useState<string>('Carregando análise da IA...');
  const [analyzing, setAnalyzing] = useState(false);
  
  // Estados para filtro de data
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  useEffect(() => {
    const data = storageService.getCouples();
    setCouples(data);
    handleAiAnalysis(data);
  }, []);

  const handleAiAnalysis = async (data: Couple[]) => {
    if (data.length === 0) {
      setAiSummary("Nenhum dado disponível ainda.");
      return;
    }
    setAnalyzing(true);
    const summary = await aiService.analyzeFeedback(data);
    setAiSummary(summary);
    setAnalyzing(false);
  };

  const exportToCSV = () => {
    if (couples.length === 0) {
      alert("Não há dados para exportar.");
      return;
    }

    let filteredCouples = [...couples];

    // Aplicar filtro de data se definido
    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : new Date(0);
      const end = endDate ? new Date(endDate) : new Date();
      // Ajustar o fim do dia para a data final
      if (endDate) end.setHours(23, 59, 59, 999);

      filteredCouples = couples.filter(c => {
        // Um casal é incluído se tiver QUALQUER avaliação no período selecionado
        return c.evaluations.some(e => {
          const evalDate = new Date(e.timestamp);
          return evalDate >= start && evalDate <= end;
        });
      });
    }

    if (filteredCouples.length === 0) {
      alert("Nenhum registro encontrado para o período selecionado.");
      return;
    }

    // Headers
    const headers = [
      "Nome Marido", "Telefone Marido", "Nome Esposa", "Telefone Esposa", 
      "Selfie URL", "Equipes que Serviu", "Equipes Desejadas (Ordem)",
      "M1 Data", "M1 Nota", "M1 O que gostou", "M1 Sugestoes",
      "M2 Data", "M2 Nota", "M2 O que gostou", "M2 Sugestoes",
      "M3 Data", "M3 Nota", "M3 O que gostou", "M3 Sugestoes"
    ];

    const rows = filteredCouples.map(c => {
      const getEval = (mId: number) => c.evaluations.find(e => e.meetingId === mId);
      const m1 = getEval(1);
      const m2 = getEval(2);
      const m3 = getEval(3);

      const formatDate = (dateStr?: string) => dateStr ? new Date(dateStr).toLocaleDateString('pt-BR') : '';

      return [
        c.husbandName,
        c.husbandPhone,
        c.wifeName,
        c.wifePhone,
        c.selfieUrl || 'N/A',
        (c.teamsServed || []).join('; '),
        (c.teamsDesired || []).join(' > '),
        formatDate(m1?.timestamp), m1?.rating || '', m1?.likedMost || '', m1?.suggestions || '',
        formatDate(m2?.timestamp), m2?.rating || '', m2?.likedMost || '', m2?.suggestions || '',
        formatDate(m3?.timestamp), m3?.rating || '', m3?.likedMost || '', m3?.suggestions || ''
      ].map(field => `"${String(field).replace(/"/g, '""')}"`);
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `presenca_casais_${startDate || 'inicio'}_ate_${endDate || 'hoje'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const attendanceData = MEETINGS.map(m => {
    const count = couples.filter(c => c.evaluations.some(e => e.meetingId === m.id)).length;
    return {
      name: m.title,
      count: count,
      percentage: couples.length > 0 ? (count / couples.length) * 100 : 0
    };
  });

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 pb-20">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard Administrativo</h1>
          <p className="text-slate-500">Gestão de Presença e Feedback dos Encontros</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4">
          {/* Seção de Filtro de Data */}
          <div className="flex flex-col sm:flex-row items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 px-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Período:</span>
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 p-1"
              />
              <span className="text-slate-300">|</span>
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 p-1"
              />
            </div>
            <button 
              onClick={exportToCSV}
              title="Exportar registros do período selecionado"
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold shadow-sm hover:bg-emerald-700 transition-all flex items-center gap-2 text-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              Exportar CSV
            </button>
          </div>

          <button 
            onClick={() => handleAiAnalysis(couples)}
            disabled={analyzing}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-indigo-700 transition-all flex items-center gap-2"
          >
            {analyzing ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Analisando...
              </span>
            ) : 'Atualizar Insights IA'}
          </button>
        </div>
      </header>

      {/* Cards de Métricas Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
            <ICONS.User className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Casais</p>
            <p className="text-3xl font-black text-slate-900">{couples.length}</p>
          </div>
        </div>
        {attendanceData.map((data, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${idx === 0 ? 'bg-emerald-100 text-emerald-600' : idx === 1 ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'}`}>
              <ICONS.Check className="w-8 h-8" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Presença {data.name}</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black text-slate-900">{data.count}</p>
                <span className="text-xs font-bold text-slate-400">({Math.round(data.percentage)}%)</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
              <ICONS.Star className="w-5 h-5 text-indigo-500" />
              Presença por Espiritualidade
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={40}>
                    {attendanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : index === 1 ? '#f59e0b' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
              <ICONS.Shield className="w-5 h-5 text-indigo-500" />
              Preferência de Equipes (1ª Opção)
            </h3>
            <div className="space-y-4">
              {couples.length > 0 ? (
                (() => {
                  const counts: Record<string, number> = {};
                  couples.forEach(c => {
                    if (c.teamsDesired?.[0]) {
                      counts[c.teamsDesired[0]] = (counts[c.teamsDesired[0]] || 0) + 1;
                    }
                  });
                  return Object.entries(counts).sort((a,b) => b[1] - a[1]).map(([name, val], idx) => (
                    <div key={name} className="flex items-center gap-3">
                      <span className="w-36 text-xs font-bold text-slate-600 truncate">{name}</span>
                      <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ${idx === 0 ? 'bg-indigo-600' : 'bg-indigo-400'}`} 
                          style={{ width: `${(val / couples.length) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-black text-slate-800 w-8 text-right">{val}</span>
                    </div>
                  ));
                })()
              ) : <p className="text-slate-400 text-center py-4 italic">Aguardando dados...</p>}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-indigo-900 text-white p-8 rounded-2xl shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
               <ICONS.Heart className="w-32 h-32" />
            </div>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <div className="bg-indigo-500/30 p-2 rounded-lg text-white">✨</div>
              Insights e Análise de IA
            </h3>
            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-white/10 text-indigo-50 whitespace-pre-line text-sm leading-relaxed max-h-[400px] overflow-y-auto custom-scrollbar">
              {aiSummary}
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <h3 className="text-xl font-bold mb-6 text-slate-800">Casais e Histórico</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] uppercase tracking-widest text-slate-400 border-b border-slate-100">
                    <th className="pb-4 font-bold">Casal</th>
                    <th className="pb-4 font-bold">M1</th>
                    <th className="pb-4 font-bold">M2</th>
                    <th className="pb-4 font-bold">M3</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {couples.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          {c.selfieUrl ? (
                            <img src={c.selfieUrl} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                <ICONS.User className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-800 text-sm">{c.husbandName} & {c.wifeName}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{c.husbandPhone}</p>
                          </div>
                        </div>
                      </td>
                      {[1, 2, 3].map(mId => {
                        const hasAttended = c.evaluations.some(e => e.meetingId === mId);
                        return (
                          <td key={mId} className="py-4">
                            <div className={`w-3 h-3 rounded-full ${hasAttended ? (mId === 1 ? 'bg-emerald-500' : mId === 2 ? 'bg-amber-500' : 'bg-rose-500') : 'bg-slate-100'}`} />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {couples.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400 italic">Nenhum registro encontrado.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
