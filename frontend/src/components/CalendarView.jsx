import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, MapPin, Users, Package, Award, Sparkles } from 'lucide-react';

export default function CalendarView({ events = [], onEventClick }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // 'week', 'month', 'quarter', 'semester', 'year'

  // Helper: Get start of week
  const getStartOfWeek = (d) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(date.setDate(diff));
  };

  // Helper: check if two dates are the same day
  const isSameDay = (d1, d2) => {
    return d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate();
  };

  // Helper: check if a date falls within an event range
  const isDateInEventRange = (date, event) => {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const start = new Date(event.data_inicio);
    const startZero = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
    const end = new Date(event.data_fim);
    const endZero = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
    return d >= startZero && d <= endZero;
  };

  // Helper: Check if event is multi-year (transcends years)
  const isMultiYearEvent = (event) => {
    const start = new Date(event.data_inicio);
    const end = new Date(event.data_fim);
    return start.getFullYear() !== end.getFullYear();
  };

  // Navigation handlers
  const handlePrev = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (viewMode === 'quarter') {
      newDate.setMonth(newDate.getMonth() - 3);
    } else if (viewMode === 'semester') {
      newDate.setMonth(newDate.getMonth() - 6);
    } else {
      newDate.setFullYear(newDate.getFullYear() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (viewMode === 'quarter') {
      newDate.setMonth(newDate.getMonth() + 3);
    } else if (viewMode === 'semester') {
      newDate.setMonth(newDate.getMonth() + 6);
    } else {
      newDate.setFullYear(newDate.getFullYear() + 1);
    }
    setCurrentDate(newDate);
  };

  // Render Title
  const getHeaderTitle = () => {
    const locale = 'pt-BR';
    if (viewMode === 'week') {
      const start = getStartOfWeek(currentDate);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return `${start.getDate()} a ${end.getDate()} de ${start.toLocaleString(locale, { month: 'long' })} / ${start.getFullYear()}`;
    } else if (viewMode === 'month') {
      return currentDate.toLocaleString(locale, { month: 'long', year: 'numeric' });
    } else if (viewMode === 'quarter') {
      const q = Math.floor(currentDate.getMonth() / 3) + 1;
      return `${q}º Trimestre de ${currentDate.getFullYear()}`;
    } else if (viewMode === 'semester') {
      const s = Math.floor(currentDate.getMonth() / 6) + 1;
      return `${s}º Semestre de ${currentDate.getFullYear()}`;
    } else {
      return `Ano de ${currentDate.getFullYear()}`;
    }
  };

  // 1. WEEK VIEW RENDER
  const renderWeekView = () => {
    const startOfWeek = getStartOfWeek(currentDate);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      days.push(day);
    }

    return (
      <div className="grid grid-cols-7 gap-4 min-h-[500px]">
        {days.map((day) => {
          const dayEvents = events.filter(e => isDateInEventRange(day, e) && e.status === 'Confirmado');
          const isToday = isSameDay(day, new Date());
          return (
            <div key={day.toISOString()} className={`flex flex-col border border-slate-200 dark:border-slate-800 rounded-2xl p-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm ${isToday ? 'ring-2 ring-indigo-500/50 border-indigo-400 bg-indigo-50/10 dark:bg-indigo-950/10' : ''}`}>
              <div className="text-center mb-3">
                <span className="text-xs font-semibold uppercase text-slate-400 block">
                  {day.toLocaleString('pt-BR', { weekday: 'short' })}
                </span>
                <span className={`text-lg font-bold inline-flex items-center justify-center w-8 h-8 rounded-full mt-1 ${isToday ? 'bg-indigo-600 text-white' : ''}`}>
                  {day.getDate()}
                </span>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto max-h-[400px]">
                {dayEvents.map(event => {
                  const isMultiYear = isMultiYearEvent(event);
                  return (
                    <div
                      key={event.id}
                      onClick={() => onEventClick(event)}
                      className={`p-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 hover:scale-[1.02] border ${
                        isMultiYear 
                          ? 'bg-gradient-to-r from-pink-500/10 to-violet-500/10 border-pink-500/40 dark:border-pink-500/30 text-pink-700 dark:text-pink-400 shadow-[0_0_10px_rgba(236,72,153,0.1)]'
                          : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/20'
                      }`}
                    >
                      <div className="font-bold truncate">{event.nome}</div>
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
                        <MapPin className="w-3 h-3" /> <span className="truncate">{event.local}</span>
                      </div>
                      {isMultiYear && (
                        <div className="inline-flex items-center gap-0.5 mt-1.5 px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-600 dark:text-pink-400 text-[9px] font-bold">
                          <Sparkles className="w-2.5 h-2.5" /> Plurianual
                        </div>
                      )}
                    </div>
                  );
                })}
                {dayEvents.length === 0 && (
                  <div className="text-center py-8 text-slate-300 dark:text-slate-700 text-xs italic">
                    Sem escalas
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // 2. MONTH VIEW RENDER
  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const adjustedFirstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // start week on Monday
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days = [];
    // Prev month padding
    const prevMonthTotalDays = new Date(year, month, 0).getDate();
    for (let i = adjustedFirstDayIndex - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthTotalDays - i),
        isCurrentMonth: false
      });
    }
    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }
    // Next month padding to complete 42 cells (6 rows)
    const nextDaysNeeded = 42 - days.length;
    for (let i = 1; i <= nextDaysNeeded; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      });
    }

    const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

    return (
      <div className="flex flex-col">
        {/* Month grid weekdays header */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center">
          {weekdays.map(wd => (
            <div key={wd} className="text-xs font-bold uppercase text-slate-400 py-1">{wd}</div>
          ))}
        </div>

        {/* Month grid days */}
        <div className="grid grid-cols-7 gap-2">
          {days.map(({ date, isCurrentMonth }) => {
            const isToday = isSameDay(date, new Date());
            const dayEvents = events.filter(e => isDateInEventRange(date, e) && e.status === 'Confirmado');

            return (
              <div
                key={date.toISOString()}
                className={`min-h-[100px] border border-slate-100 dark:border-slate-900 rounded-2xl p-2 flex flex-col transition-all bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm ${
                  !isCurrentMonth ? 'opacity-30' : ''
                } ${
                  isToday ? 'ring-2 ring-indigo-500/50 border-indigo-400 bg-indigo-50/10 dark:bg-indigo-950/10' : ''
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-xs font-bold w-6 h-6 rounded-full inline-flex items-center justify-center ${isToday ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>
                    {date.getDate()}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  )}
                </div>
                <div className="flex-1 space-y-1 overflow-y-auto max-h-[80px]">
                  {dayEvents.map(event => {
                    const isMultiYear = isMultiYearEvent(event);
                    return (
                      <div
                        key={event.id}
                        onClick={() => onEventClick(event)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer truncate transition-all ${
                          isMultiYear
                            ? 'bg-gradient-to-r from-pink-500/10 to-violet-500/10 border-l-2 border-pink-500 text-pink-700 dark:text-pink-400 shadow-[0_0_5px_rgba(236,72,153,0.1)]'
                            : 'bg-indigo-500/10 border-l-2 border-indigo-500 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/20'
                        }`}
                        title={event.nome}
                      >
                        {event.nome}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 3. TIMELINE VIEW RENDER (Quarterly, Semester, Year)
  const renderTimelineView = (monthsCount) => {
    // Generate dates intervals
    const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    
    // Generate array of months
    const months = [];
    for (let i = 0; i < monthsCount; i++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      months.push(d);
    }

    const locale = 'pt-BR';
    const endRangeDate = new Date(startDate.getFullYear(), startDate.getMonth() + monthsCount, 0);

    // Filter events active in this range
    const rangeEvents = events.filter(event => {
      const eStart = new Date(event.data_inicio);
      const eEnd = new Date(event.data_fim);
      return eStart <= endRangeDate && eEnd >= startDate && event.status === 'Confirmado';
    });

    return (
      <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm shadow-sm">
        
        {/* Timeline Header Months */}
        <div className="grid border-b border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 text-center font-bold text-sm tracking-wide text-slate-500 py-3"
             style={{ gridTemplateColumns: `repeat(${monthsCount}, minmax(0, 1fr))` }}>
          {months.map(m => (
            <div key={m.toISOString()} className="border-r border-slate-200/50 dark:border-slate-800/50 last:border-r-0 uppercase text-xs">
              {m.toLocaleString(locale, { month: 'long', year: 'numeric' })}
            </div>
          ))}
        </div>

        {/* Timeline Body */}
        <div className="p-4 space-y-4 min-h-[300px]">
          {rangeEvents.map(event => {
            const eStart = new Date(event.data_inicio);
            const eEnd = new Date(event.data_fim);
            const isMultiYear = isMultiYearEvent(event);

            // Calculate percentage positions
            const totalMs = endRangeDate.getTime() - startDate.getTime();
            
            // Limit start/end to display range
            const visibleStartMs = Math.max(eStart.getTime(), startDate.getTime());
            const visibleEndMs = Math.min(eEnd.getTime(), endRangeDate.getTime());
            
            const startPct = ((visibleStartMs - startDate.getTime()) / totalMs) * 100;
            const widthPct = ((visibleEndMs - visibleStartMs) / totalMs) * 100;

            return (
              <div key={event.id} className="relative h-20 flex items-center">
                
                {/* Visual Grid Lines in the background */}
                <div className="absolute inset-0 grid pointer-events-none" 
                     style={{ gridTemplateColumns: `repeat(${monthsCount}, minmax(0, 1fr))` }}>
                  {Array.from({ length: monthsCount }).map((_, idx) => (
                    <div key={idx} className="border-r border-slate-200/20 dark:border-slate-800/20 h-full last:border-r-0" />
                  ))}
                </div>

                {/* Event Bar */}
                <div
                  onClick={() => onEventClick(event)}
                  className={`absolute h-14 rounded-2xl p-3 cursor-pointer shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.01] flex flex-col justify-center border ${
                    isMultiYear 
                      ? 'bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-indigo-500/10 border-pink-500/60 dark:border-pink-500/40 text-pink-700 dark:text-pink-300 ring-2 ring-pink-500/20 shadow-[0_0_15px_rgba(236,72,153,0.15)]'
                      : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20'
                  }`}
                  style={{ 
                    left: `${Math.max(0, Math.min(95, startPct))}%`, 
                    width: `${Math.max(4, Math.min(100, widthPct))}%`,
                    minWidth: '150px' 
                  }}
                >
                  <div className="font-bold text-xs truncate flex items-center gap-1.5">
                    {isMultiYear && <Award className="w-3.5 h-3.5 text-pink-500 animate-spin-slow shrink-0" />}
                    <span className="truncate">{event.nome}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] mt-1 opacity-80 text-slate-400">
                    <span className="flex items-center gap-0.5 truncate"><MapPin className="w-2.5 h-2.5" /> {event.local}</span>
                    <span className="hidden sm:inline-block">({eStart.getDate()}/${eStart.getMonth()+1} - {eEnd.getDate()}/${eEnd.getMonth()+1})</span>
                  </div>
                </div>

              </div>
            );
          })}
          {rangeEvents.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <CalIcon className="w-12 h-12 stroke-[1.2] text-slate-300 mb-2" />
              <p className="text-sm italic">Nenhum evento agendado para este período.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Calendar Controls & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 border border-slate-200/50 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/20 backdrop-blur-md rounded-2xl">
        
        {/* Navigation buttons */}
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrev}
            className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <h2 className="text-lg font-bold tracking-tight text-slate-700 dark:text-slate-300 min-w-[200px] text-center capitalize">
            {getHeaderTitle()}
          </h2>

          <button 
            onClick={handleNext}
            className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* View mode buttons */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl self-start sm:self-auto border border-slate-200/30 dark:border-slate-800/30">
          {[
            { id: 'week', label: 'Semana' },
            { id: 'month', label: 'Mês' },
            { id: 'quarter', label: 'Trimestre' },
            { id: 'semester', label: 'Semestre' },
            { id: 'year', label: 'Ano' },
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setViewMode(opt.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                viewMode === opt.id 
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-800/50' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

      </div>

      {/* Calendar Area */}
      <div className="animate-fadeIn">
        {viewMode === 'week' && renderWeekView()}
        {viewMode === 'month' && renderMonthView()}
        {viewMode === 'quarter' && renderTimelineView(3)}
        {viewMode === 'semester' && renderTimelineView(6)}
        {viewMode === 'year' && renderTimelineView(12)}
      </div>

    </div>
  );
}
