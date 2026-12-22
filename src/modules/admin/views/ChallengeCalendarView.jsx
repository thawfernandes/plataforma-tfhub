import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Flame, Trophy, Calendar, Check, CheckCircle2, ChevronDown,
  Sparkles, RotateCcw, Target, Layers, Film, MessageCircle
} from 'lucide-react';
import { ConfirmDialog, useToast } from '../../../components/index';
import {
  CHALLENGE_HANDLE,
  CONTENT_FORMATS,
  buildChallengeDays,
  buildChallengeWeeks,
  createEmptyEntry,
  getChallengeSummary,
  getTodayDayInfo,
  loadChallengeEntries,
  loadLastCelebratedLevel,
  saveChallengeEntries,
  saveLastCelebratedLevel,
} from '../utils/challengeCalendar';
import styles from './ChallengeCalendarView.module.css';

const CONFETTI_COLORS = ['#f472b6', '#7c3aed', '#a78bfa', '#38bdf8', '#10b981', '#fbbf24'];

function InstagramIcon({ size = 12, style }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function getFormatIcon(formatId) {
  switch (formatId) {
    case 'reel':
      return <Film size={13} />;
    case 'stories':
      return <MessageCircle size={13} />;
    case 'carrossel':
      return <Layers size={13} />;
    default:
      return null;
  }
}

export default function ChallengeCalendarView() {
  const { toast } = useToast();
  const [entries, setEntries] = useState(() => loadChallengeEntries());
  const [filter, setFilter] = useState('all'); // 'all' | 'current-week' | 'pending' | 'completed'
  const [celebration, setCelebration] = useState(null); // { level, title, completedWeeks }
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const days = useMemo(() => buildChallengeDays(), []);
  const weeks = useMemo(() => buildChallengeWeeks(days), [days]);
  const todayInfo = useMemo(() => getTodayDayInfo(days), [days]);
  const summary = useMemo(() => getChallengeSummary(entries), [entries]);

  const [openWeeks, setOpenWeeks] = useState(() => {
    const initial = {};
    weeks.forEach((w) => {
      initial[w.index] = true;
    });
    return initial;
  });

  const todayCardRef = useRef(null);
  const lastLevelRef = useRef(loadLastCelebratedLevel());

  // Persist entries automatically to localStorage
  useEffect(() => {
    saveChallengeEntries(entries);
  }, [entries]);

  // Detect level-up and trigger celebration animation
  useEffect(() => {
    if (summary.level > lastLevelRef.current) {
      lastLevelRef.current = summary.level;
      saveLastCelebratedLevel(summary.level);
      setCelebration({
        level: summary.level,
        title: summary.levelTitle,
        completedWeeks: summary.completedWeeksCount,
      });
    } else if (summary.level < lastLevelRef.current) {
      lastLevelRef.current = summary.level;
      saveLastCelebratedLevel(summary.level);
    }
  }, [summary.level, summary.levelTitle, summary.completedWeeksCount]);

  // Confetti pieces generated once per celebration
  const confettiPieces = useMemo(() => {
    if (!celebration) return [];
    return Array.from({ length: 36 }).map((_, idx) => ({
      id: idx,
      left: `${(idx * 2.9 + (idx % 5) * 4) % 100}%`,
      delay: `${(idx % 9) * 0.08}s`,
      duration: `${2.2 + (idx % 5) * 0.35}s`,
      color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
      rotation: `${(idx * 37) % 360}deg`,
    }));
  }, [celebration]);

  const updateDayEntry = (dayKey, updater) => {
    setEntries((prev) => {
      const current = prev[dayKey] ? { ...prev[dayKey] } : createEmptyEntry();
      const updated = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      return {
        ...prev,
        [dayKey]: {
          ...updated,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const toggleFormat = (dayKey, formatId) => {
    updateDayEntry(dayKey, (current) => {
      const exists = current.formats.includes(formatId);
      return {
        ...current,
        formats: exists
          ? current.formats.filter((id) => id !== formatId)
          : [...current.formats, formatId],
      };
    });
  };

  const updateNote = (dayKey, note) => {
    updateDayEntry(dayKey, (current) => ({ ...current, note }));
  };

  const toggleCompleted = (dayKey) => {
    updateDayEntry(dayKey, (current) => ({ ...current, completed: !current.completed }));
  };

  const toggleWeekOpen = (weekIndex) => {
    setOpenWeeks((prev) => ({
      ...prev,
      [weekIndex]: !prev[weekIndex],
    }));
  };

  const jumpToToday = () => {
    setFilter('all');
    setOpenWeeks((prev) => ({
      ...prev,
      [todayInfo.weekIndex]: true,
    }));
    setTimeout(() => {
      if (todayCardRef.current) {
        todayCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  };

  const handleConfirmReset = () => {
    setEntries({});
    lastLevelRef.current = 1;
    saveLastCelebratedLevel(1);
    setConfirmResetOpen(false);
    setCelebration(null);
    toast.success('Calendário do desafio reiniciado!');
  };

  const getFilteredDays = (week) => {
    if (filter === 'pending') return week.days.filter((d) => !entries[d.key]?.completed);
    if (filter === 'completed') return week.days.filter((d) => Boolean(entries[d.key]?.completed));
    return week.days;
  };

  const visibleWeeks = filter === 'current-week'
    ? weeks.filter((w) => w.index === todayInfo.weekIndex)
    : weeks;

  const dayCardLabel = (() => {
    if (todayInfo.status === 'before') {
      return `Começa em ${todayInfo.daysUntilStart} ${todayInfo.daysUntilStart === 1 ? 'dia' : 'dias'}`;
    }
    if (todayInfo.status === 'after') {
      return 'Ciclo concluído';
    }
    return `${todayInfo.day.dateBR} • ${summary.activeWeekTitle}`;
  })();

  const dayValueDisplay = (() => {
    if (todayInfo.status === 'before') return 'Em breve';
    if (todayInfo.status === 'after') return 'Dia 30';
    return `Dia ${todayInfo.dayNumber}`;
  })();

  return (
    <div className={styles.container}>
      {/* Hero Header */}
      <section className={styles.heroCard}>
        <div className={styles.heroTop}>
          <div>
            <span className={styles.eyebrow}>
              <Flame size={13} />
              Desafio de Constância • 30 Dias
            </span>
            <h1 className={styles.title}>
              Calendário do Desafio — <span className={styles.titleAccent}>TF Hub</span>
            </h1>
            <p className={styles.subtitle}>
              <span>18/12/2026 (Dia 1) até 16/01/2027 (Dia 30)</span>
              <span>•</span>
              <span className={styles.handleBadge}>
                <InstagramIcon size={12} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                {CHALLENGE_HANDLE}
              </span>
            </p>
          </div>

          <div className={styles.heroActions}>
            <span className={styles.savedChip} title="Todas as alterações são salvas automaticamente neste navegador">
              <CheckCircle2 size={14} />
              Salvo neste navegador
            </span>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw size={13} />
              Reiniciar
            </button>
          </div>
        </div>

        {/* Challenge Rules */}
        <div className={styles.rulesStrip}>
          <span className={styles.rulesLabel}>Regras:</span>
          <span className={styles.rulePill}>
            <span className={styles.ruleDot} style={{ background: '#f472b6' }} />
            Reel: 1 por dia
          </span>
          <span className={styles.rulePill}>
            <span className={styles.ruleDot} style={{ background: '#a78bfa' }} />
            Stories: 1/dia ou a cada 2 dias
          </span>
          <span className={styles.rulePill}>
            <span className={styles.ruleDot} style={{ background: '#38bdf8' }} />
            Carrosséis: 3 a 7 por semana
          </span>
          <span className={styles.ruleHint}>
            Sem temas prescritos — o conteúdo é o material que você criar.
          </span>
        </div>
      </section>

      {/* Top Dashboard Panel */}
      <section className={styles.statsGrid} aria-label="Resumo do desafio">
        <div className={`${styles.statCard} ${styles.statCardLevel}`}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Nível Atual</span>
            <span className={styles.statIcon}>
              <Trophy size={16} />
            </span>
          </div>
          <div className={styles.statValue}>Nível {summary.level}</div>
          <span className={styles.statSub}>
            {summary.levelTitle} • {summary.completedWeeksCount}/{summary.totalWeeksCount} blocos
          </span>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Dia Atual</span>
            <span className={styles.statIcon}>
              <Calendar size={16} />
            </span>
          </div>
          <div className={styles.statValue}>
            {dayValueDisplay}
            {todayInfo.status === 'active' && (
              <span className={styles.statValueSmall}> / 30</span>
            )}
          </div>
          <span className={styles.statSub}>{dayCardLabel}</span>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Progresso da Semana</span>
            <span className={styles.statIcon}>
              <Target size={16} />
            </span>
          </div>
          <div className={styles.statValue}>
            {summary.weekCompleted}
            <span className={styles.statValueSmall}> de {summary.weekTotal} dias</span>
          </div>
          <div className={styles.progressTrack} role="progressbar" aria-valuenow={summary.weekPercent} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={`${styles.progressFill} ${summary.weekPercent === 100 ? styles.progressFillSuccess : ''}`}
              style={{ width: `${summary.weekPercent}%` }}
            />
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Progresso Total</span>
            <span className={styles.statIcon}>
              <Sparkles size={16} />
            </span>
          </div>
          <div className={styles.statValue}>
            {summary.completedTotal}
            <span className={styles.statValueSmall}> de 30 dias ({summary.totalPercent}%)</span>
          </div>
          <div className={styles.progressTrack} role="progressbar" aria-valuenow={summary.totalPercent} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={`${styles.progressFill} ${summary.totalPercent === 100 ? styles.progressFillSuccess : ''}`}
              style={{ width: `${summary.totalPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Filters & Jump to Today */}
      <div className={styles.controlsBar}>
        <div className={styles.filterGroup}>
          {[
            { id: 'all', label: 'Todos os 30 dias' },
            { id: 'current-week', label: 'Semana atual' },
            { id: 'pending', label: 'Pendentes' },
            { id: 'completed', label: 'Concluídos' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.filterBtn} ${filter === item.id ? styles.filterBtnActive : ''}`}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {todayInfo.status === 'active' && (
          <button type="button" className={styles.jumpTodayBtn} onClick={jumpToToday}>
            <Calendar size={14} />
            Ir para hoje (Dia {todayInfo.dayNumber})
          </button>
        )}
      </div>

      {/* Weeks & Days */}
      <div className={styles.weeksList}>
        {visibleWeeks.map((week) => {
          const filteredDays = getFilteredDays(week);
          const weekCompletedCount = week.days.filter((d) => Boolean(entries[d.key]?.completed)).length;
          const isWeekComplete = week.days.length > 0 && weekCompletedCount === week.days.length;
          const weekPercent = week.days.length > 0
            ? Math.round((weekCompletedCount / week.days.length) * 100)
            : 0;

          const carouselCount = week.days.filter((d) => entries[d.key]?.formats?.includes('carrossel')).length;
          const reelCount = week.days.filter((d) => entries[d.key]?.formats?.includes('reel')).length;
          const storiesCount = week.days.filter((d) => entries[d.key]?.formats?.includes('stories')).length;

          const isOpen = Boolean(openWeeks[week.index]) || filter === 'current-week';

          return (
            <section
              key={week.index}
              className={`${styles.weekSection} ${isWeekComplete ? styles.weekSectionComplete : ''}`}
            >
              <button
                type="button"
                className={styles.weekHeader}
                onClick={() => toggleWeekOpen(week.index)}
                aria-expanded={isOpen}
              >
                <div className={styles.weekHeaderLeft}>
                  <span className={`${styles.weekBadge} ${isWeekComplete ? styles.weekBadgeComplete : ''}`}>
                    {isWeekComplete ? <Check size={18} /> : week.isFinal ? '★' : `S${week.index + 1}`}
                  </span>
                  <div>
                    <div className={styles.weekTitleRow}>
                      <h2 className={styles.weekTitle}>{week.title}</h2>
                      {isWeekComplete && (
                        <span className={styles.weekCompleteTag}>
                          <Trophy size={11} />
                          +1 Nível desbloqueado!
                        </span>
                      )}
                    </div>
                    <p className={styles.weekMeta}>
                      {week.subtitle} • {week.rangeLabel}
                    </p>
                  </div>
                </div>

                <div className={styles.weekHeaderRight}>
                  <div className={styles.weekMiniStats}>
                    <span className={styles.miniStat}>Reels: {reelCount}</span>
                    <span className={styles.miniStat}>Stories: {storiesCount}</span>
                    <span
                      className={`${styles.miniStat} ${!week.isFinal && carouselCount >= 3 ? styles.miniStatGood : ''}`}
                      title="Meta semanal: 3 a 7 carrosséis"
                    >
                      Carrosséis: {carouselCount}{week.isFinal ? '' : '/3–7'}
                    </span>
                  </div>

                  <div className={styles.weekProgressWrap}>
                    <span className={styles.weekProgressCount}>
                      {weekCompletedCount}/{week.days.length}
                    </span>
                    <div className={styles.weekProgressBar}>
                      <div
                        className={`${styles.progressFill} ${isWeekComplete ? styles.progressFillSuccess : ''}`}
                        style={{ width: `${weekPercent}%` }}
                      />
                    </div>
                  </div>

                  <ChevronDown
                    size={18}
                    className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                  />
                </div>
              </button>

              {isOpen && (
                filteredDays.length === 0 ? (
                  <div className={styles.emptyFiltered}>
                    {filter === 'pending'
                      ? '🎉 Todos os dias desta semana já foram concluídos!'
                      : 'Nenhum dia concluído nesta semana ainda.'}
                  </div>
                ) : (
                  <div className={styles.daysGrid}>
                    {filteredDays.map((day) => {
                      const entry = entries[day.key] || createEmptyEntry();
                      const isToday = todayInfo.status === 'active' && day.key === todayInfo.todayKey;

                      return (
                        <article
                          key={day.key}
                          ref={isToday ? todayCardRef : null}
                          className={[
                            styles.dayCard,
                            isToday ? styles.dayCardToday : '',
                            entry.completed ? styles.dayCardCompleted : '',
                          ].filter(Boolean).join(' ')}
                        >
                          <div className={styles.dayCardHeader}>
                            <div>
                              <div className={styles.dayNumberRow}>
                                <span className={styles.dayNumber}>Dia {day.dayNumber}</span>
                                {isToday && <span className={styles.todayBadge}>Hoje</span>}
                              </div>
                              <div className={styles.dayDate}>
                                {day.weekday}, {day.dateBR}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleCompleted(day.key)}
                              className={`${styles.checkCircleBtn} ${entry.completed ? styles.checkCircleBtnDone : ''}`}
                              aria-label={entry.completed ? `Desmarcar Dia ${day.dayNumber} como concluído` : `Marcar Dia ${day.dayNumber} como concluído`}
                              title={entry.completed ? 'Concluído' : 'Marcar como concluído'}
                            >
                              <Check size={15} strokeWidth={3} />
                            </button>
                          </div>

                          {/* Formats Multi-Select */}
                          <div className={styles.formatRow} role="group" aria-label={`Formatos do Dia ${day.dayNumber}`}>
                            {CONTENT_FORMATS.map((fmt) => {
                              const active = entry.formats.includes(fmt.id);
                              const activeClass = fmt.id === 'reel'
                                ? styles.formatReelActive
                                : fmt.id === 'stories'
                                  ? styles.formatStoriesActive
                                  : styles.formatCarrosselActive;

                              return (
                                <button
                                  key={fmt.id}
                                  type="button"
                                  onClick={() => toggleFormat(day.key, fmt.id)}
                                  className={`${styles.formatPill} ${active ? `${styles.formatPillActive} ${activeClass}` : ''}`}
                                  aria-pressed={active}
                                  title={`${fmt.label} (${fmt.hint})`}
                                >
                                  {getFormatIcon(fmt.id)}
                                  <span>{fmt.label}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Free text content note */}
                          <textarea
                            className={styles.noteInput}
                            value={entry.note}
                            onChange={(e) => updateNote(day.key, e.target.value)}
                            placeholder='Ex.: "Reel sobre posicionamento"'
                            aria-label={`Conteúdo do Dia ${day.dayNumber}`}
                            rows={2}
                          />

                          {/* Complete Checkbox/Button */}
                          <button
                            type="button"
                            onClick={() => toggleCompleted(day.key)}
                            className={`${styles.completeBtn} ${entry.completed ? styles.completeBtnDone : ''}`}
                            aria-pressed={entry.completed}
                          >
                            {entry.completed ? (
                              <>
                                <CheckCircle2 size={15} />
                                <span>Concluído</span>
                              </>
                            ) : (
                              <>
                                <Check size={15} />
                                <span>Marcar como concluído</span>
                              </>
                            )}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )
              )}
            </section>
          );
        })}
      </div>

      {/* Level Up Celebration Modal */}
      {celebration && (
        <div
          className={styles.celebrationOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebration-title"
          onClick={() => setCelebration(null)}
        >
          <div className={styles.confettiLayer} aria-hidden="true">
            {confettiPieces.map((piece) => (
              <span
                key={piece.id}
                className={styles.confettiPiece}
                style={{
                  left: piece.left,
                  backgroundColor: piece.color,
                  animationDelay: piece.delay,
                  animationDuration: piece.duration,
                  transform: `rotate(${piece.rotation})`,
                }}
              />
            ))}
          </div>

          <div className={styles.celebrationCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.celebrationTrophy}>
              <Trophy size={36} />
            </div>
            <span className={styles.celebrationTag}>Conquista desbloqueada</span>
            <h2 id="celebration-title" className={styles.celebrationTitle}>
              🎉 Você subiu para o Nível {celebration.level}!
            </h2>
            <p className={styles.celebrationDesc}>
              Incrível! Você concluiu todos os dias de{' '}
              <strong>
                {celebration.completedWeeks}{' '}
                {celebration.completedWeeks === 1 ? 'semana completa' : 'etapas completas'}
              </strong>{' '}
              no desafio do <strong>{CHALLENGE_HANDLE}</strong>. Agora seu título é{' '}
              <strong>{celebration.title}</strong>!
            </p>
            <button
              type="button"
              className={styles.celebrationBtn}
              onClick={() => setCelebration(null)}
            >
              Continuar firme!
            </button>
          </div>
        </div>
      )}

      {/* Confirm Reset Dialog */}
      <ConfirmDialog
        open={confirmResetOpen}
        title="Reiniciar calendário do desafio"
        description="Tem certeza que deseja apagar todas as marcações, anotações e progresso dos 30 dias? Essa ação não pode ser desfeita."
        confirmText="Sim, reiniciar"
        onConfirm={handleConfirmReset}
        onClose={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
