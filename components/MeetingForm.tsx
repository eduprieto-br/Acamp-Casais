
import React, { useState, useEffect, useRef } from 'react';
import { ICONS, MEETINGS, TEAM_OPTIONS } from '../constants';
import { storageService } from '../services/storageService';
import { Couple, Evaluation } from '../types';

interface MeetingFormProps {
  meetingId: number;
  onSuccess: () => void;
}

const MeetingForm: React.FC<MeetingFormProps> = ({ meetingId, onSuccess }) => {
  const [step, setStep] = useState(meetingId === 1 ? 'registration' : 'search');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Couple[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [foundCouple, setFoundCouple] = useState<Couple | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Form states
  const [husbandName, setHusbandName] = useState('');
  const [wifeName, setWifeName] = useState('');
  const [husbandPhone, setHusbandPhone] = useState('');
  const [wifePhone, setWifePhone] = useState('');
  const [selfie, setSelfie] = useState<string | null>(null);
  
  // Teams states
  const [teamsServed, setTeamsServed] = useState<string[]>([]);
  const [teamsDesired, setTeamsDesired] = useState<string[]>(TEAM_OPTIONS);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);

  // Evaluation states
  const [rating, setRating] = useState(0);
  const [likedMost, setLikedMost] = useState('');
  const [suggestionsText, setSuggestionsText] = useState('');

  // Fechar sugestões ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Monitorar busca para auto-complete
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const allCouples = storageService.getCouples();
      const filtered = allCouples.filter(c => 
        c.husbandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.wifeName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const formatPhone = (value: string) => {
    if (!value) return "";
    value = value.replace(/\D/g, "");
    value = value.replace(/^(\d{2})(\d)/g, "($1) $2");
    value = value.replace(/(\d)(\d{4})$/, "$1-$2");
    return value;
  };

  const handlePhoneChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    if (formatted.length <= 15) {
      setter(formatted);
    }
  };

  const selectCouple = (couple: Couple) => {
    setFoundCouple(couple);
    setSearchQuery(`${couple.husbandName} & ${couple.wifeName}`);
    setShowSuggestions(false);
    setStep('evaluation');
  };

  const handleManualSearch = () => {
    const couple = storageService.findCoupleByName(searchQuery);
    if (couple) {
      selectCouple(couple);
    } else if (searchQuery.trim().length > 0) {
      alert('Nenhum casal encontrado com este nome. Por favor, utilize o cadastro de novo casal.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelfie(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleTeamServed = (team: string) => {
    setTeamsServed(prev => 
      prev.includes(team) ? prev.filter(t => t !== team) : [...prev, team]
    );
  };

  // Drag and Drop Handlers
  const handleDragStart = (index: number) => {
    setDraggedItemIndex(index);
  };

  const handleDragEnter = (index: number) => {
    if (draggedItemIndex === null || draggedItemIndex === index) return;
    
    const newOrder = [...teamsDesired];
    const draggedItem = newOrder[draggedItemIndex];
    newOrder.splice(draggedItemIndex, 1);
    newOrder.splice(index, 0, draggedItem);
    
    setDraggedItemIndex(index);
    setTeamsDesired(newOrder);
  };

  const handleDragEnd = () => {
    setDraggedItemIndex(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Por favor, selecione uma nota de avaliação antes de confirmar.");
      return;
    }

    const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
    if (meetingId === 1 && !foundCouple && step === 'registration') {
      if (!phoneRegex.test(husbandPhone) || !phoneRegex.test(wifePhone)) {
        alert("Por favor, preencha os telefones corretamente no formato (XX) 99999-9999.");
        return;
      }
    }

    setLoading(true);

    const evaluation: Evaluation = {
      meetingId,
      rating,
      likedMost,
      suggestions: suggestionsText,
      timestamp: new Date().toISOString()
    };

    if (meetingId === 1 && !foundCouple) {
      const newCouple: Couple = {
        id: crypto.randomUUID(),
        husbandName,
        wifeName,
        husbandPhone,
        wifePhone,
        selfieUrl: selfie || undefined,
        teamsServed,
        teamsDesired,
        evaluations: [evaluation]
      };
      storageService.addCouple(newCouple);
    } else if (foundCouple) {
      const updatedEvaluations = [...foundCouple.evaluations, evaluation];
      storageService.updateCouple(foundCouple.id, { evaluations: updatedEvaluations });
    }

    setLoading(false);
    onSuccess();
  };

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-indigo-600 p-6 text-white text-center">
          <h2 className="text-2xl font-bold">{MEETINGS[meetingId - 1].title}</h2>
          <p className="opacity-90">{MEETINGS[meetingId - 1].description}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {step === 'search' && (
            <div className="space-y-6 animate-fade-in" ref={searchRef}>
              <div className="space-y-4">
                <label className="block text-sm font-medium text-slate-700">Digite o nome de um dos cônjuges para o check-in rápido</label>
                <div className="relative">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                         <ICONS.User className="w-5 h-5" />
                       </div>
                       <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Ex: João ou Maria..."
                        className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 pl-10 pr-3 py-3 border transition-all"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleManualSearch}
                      className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-md font-bold whitespace-nowrap"
                    >
                      Check-in
                    </button>
                  </div>

                  {/* Dropdown de Sugestões Otimizado */}
                  {showSuggestions && (
                    <div className="absolute z-50 mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      {suggestions.length > 0 ? (
                        <>
                          <div className="bg-slate-50 px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                            Casais Encontrados
                          </div>
                          {suggestions.map((couple) => (
                            <button
                              key={couple.id}
                              type="button"
                              onClick={() => selectCouple(couple)}
                              className="w-full flex items-center gap-4 p-4 text-left hover:bg-indigo-50 transition-colors border-b border-slate-50 last:border-0 group"
                            >
                              <div className="relative">
                                {couple.selfieUrl ? (
                                  <img src={couple.selfieUrl} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm group-hover:border-indigo-200 transition-all" />
                                ) : (
                                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-rose-100 flex items-center justify-center text-indigo-500 border-2 border-white shadow-sm">
                                    <ICONS.Heart className="w-6 h-6 text-rose-400 fill-rose-100" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">{couple.husbandName} & {couple.wifeName}</p>
                                <p className="text-xs text-slate-500 flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-green-500"></span> 
                                  Já cadastrado
                                </p>
                              </div>
                              <div className="text-slate-300 group-hover:text-indigo-500 transition-colors">
                                <ICONS.Check className="w-5 h-5" />
                              </div>
                            </button>
                          ))}
                        </>
                      ) : (
                        <div className="p-8 text-center animate-fade-in">
                          <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                            <ICONS.User className="w-8 h-8 opacity-50" />
                          </div>
                          <p className="font-bold text-slate-800 mb-1">Nenhum casal encontrado</p>
                          <p className="text-sm text-slate-500 mb-6 px-4">Não encontramos ninguém com o nome "<span className="italic font-medium">{searchQuery}</span>".</p>
                          <button
                            type="button"
                            onClick={() => setStep('registration')}
                            className="bg-indigo-50 text-indigo-700 px-6 py-2 rounded-lg font-bold hover:bg-indigo-100 transition-all border border-indigo-100"
                          >
                            Cadastrar Novo Casal
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="text-center pt-6 border-t border-slate-50">
                <p className="text-sm text-slate-500 mb-3">Está vindo pela primeira vez hoje?</p>
                <button
                  type="button"
                  onClick={() => setStep('registration')}
                  className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700 transition-colors group"
                >
                  <span className="bg-indigo-50 p-2 rounded-full group-hover:bg-indigo-100 transition-colors">
                    <ICONS.Heart className="w-4 h-4" />
                  </span>
                  Criar ficha de novo casal
                </button>
              </div>
            </div>
          )}

          {step === 'registration' && (
            <div className="space-y-8 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900 border-b pb-2 flex items-center gap-2">
                    <ICONS.User className="w-4 h-4 text-indigo-500" /> Marido
                  </h3>
                  <input
                    required
                    type="text"
                    placeholder="Nome do Marido"
                    value={husbandName}
                    onChange={(e) => setHusbandName(e.target.value)}
                    className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Celular (Marido) (XX) 99999-9999"
                    value={husbandPhone}
                    onChange={handlePhoneChange(setHusbandPhone)}
                    className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border"
                  />
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900 border-b pb-2 flex items-center gap-2">
                    <ICONS.User className="w-4 h-4 text-rose-500" /> Esposa
                  </h3>
                  <input
                    required
                    type="text"
                    placeholder="Nome da Esposa"
                    value={wifeName}
                    onChange={(e) => setWifeName(e.target.value)}
                    className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Celular (Esposa) (XX) 99999-9999"
                    value={wifePhone}
                    onChange={handlePhoneChange(setWifePhone)}
                    className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-bold text-slate-800 flex items-center gap-2">
                  <ICONS.Camera className="w-4 h-4" /> Selfie do Casal
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
                {selfie && (
                  <div className="mt-4 flex justify-center">
                    <img src={selfie} alt="Preview" className="w-32 h-32 object-cover rounded-xl border-4 border-indigo-50 shadow-md" />
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-900">Quais equipes já serviram?</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {TEAM_OPTIONS.map(team => (
                    <button
                      key={team}
                      type="button"
                      onClick={() => toggleTeamServed(team)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-sm font-medium transition-all ${
                        teamsServed.includes(team) 
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                          : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                      }`}
                    >
                      {team}
                      {teamsServed.includes(team) && <ICONS.Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-900">Quais equipes gostaria de servir?</h3>
                <p className="text-xs text-slate-500 italic">Segure e arraste para definir sua ordem de prioridade.</p>
                <div className="space-y-2">
                  {teamsDesired.map((team, index) => (
                    <div
                      key={team}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragEnter={() => handleDragEnter(index)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => e.preventDefault()}
                      className={`flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl cursor-grab active:cursor-grabbing transition-all hover:border-indigo-300 hover:shadow-md ${
                        draggedItemIndex === index ? 'opacity-40 scale-95 border-indigo-500' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                          {index + 1}
                        </span>
                        <span className="font-semibold text-slate-700 uppercase tracking-wide text-sm">{team}</span>
                      </div>
                      <div className="text-slate-400">
                        <ICONS.Grip className="w-6 h-6" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('evaluation')}
                className="w-full bg-indigo-100 text-indigo-700 font-bold py-4 rounded-xl shadow hover:bg-indigo-200 transition-all flex items-center justify-center gap-2"
              >
                Próximo Passo: Avaliação do Encontro
              </button>
            </div>
          )}

          {step === 'evaluation' && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 text-indigo-800 text-center flex flex-col items-center gap-3">
                <div className="flex items-center gap-2 font-bold text-xl">
                  <ICONS.Heart className="w-6 h-6 text-rose-500 fill-current" />
                  {foundCouple ? `${foundCouple.husbandName} & ${foundCouple.wifeName}` : `${husbandName} & ${wifeName}`}
                </div>
                <p className="text-sm opacity-80 italic">Quase pronto! Conte-nos como foi hoje.</p>
              </div>
              
              <div className="space-y-4 text-center">
                <label className="block text-lg font-bold text-slate-800">Como vocês avaliam o encontro de hoje?</label>
                <div className="flex justify-center gap-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`transition-all hover:scale-125 ${rating >= star ? 'text-yellow-400' : 'text-slate-200'}`}
                    >
                      <ICONS.Star className="w-12 h-12 fill-current" />
                    </button>
                  ))}
                </div>
                {rating === 0 && <p className="text-xs text-rose-500 animate-pulse font-medium">Selecione uma avaliação para liberar o envio.</p>}
              </div>

              <div className="space-y-3">
                <label className="block font-bold text-slate-800">O que vocês mais gostaram hoje?</label>
                <textarea
                  required
                  rows={4}
                  value={likedMost}
                  onChange={(e) => setLikedMost(e.target.value)}
                  className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-4 border"
                  placeholder="Compartilhe os pontos positivos..."
                />
              </div>

              <div className="space-y-3">
                <label className="block font-bold text-slate-800">Alguma sugestão ou comentário?</label>
                <textarea
                  rows={2}
                  value={suggestionsText}
                  onChange={(e) => setSuggestionsText(e.target.value)}
                  className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-4 border"
                  placeholder="Opcional..."
                />
              </div>

              <div className="pt-4 flex flex-col gap-3">
                <button
                  disabled={loading || rating === 0}
                  type="submit"
                  className="w-full bg-indigo-600 text-white font-bold py-5 rounded-2xl shadow-xl hover:bg-indigo-700 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed transition-all transform hover:translate-y-[-2px] active:translate-y-[0] text-lg"
                >
                  {loading ? 'Processando...' : 'Confirmar Presença e Enviar Avaliação'}
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    if (foundCouple) {
                      setStep('search');
                      setFoundCouple(null);
                    } else {
                      setStep('registration');
                    }
                  }}
                  className="text-slate-500 text-sm font-medium hover:text-indigo-600"
                >
                  ← Voltar
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default MeetingForm;
