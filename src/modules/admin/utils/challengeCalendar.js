/**
 * Helper compartilhado do "Calendário do Desafio — TF Hub"
 * Período: 18/12/2026 (Dia 1) a 16/01/2027 (Dia 30)
 * Perfil: @tfhub.design
 */

export const CHALLENGE_STORAGE_KEY = 'tfhub_challenge_calendar_v1';
export const CHALLENGE_LAST_LEVEL_KEY = 'tfhub_challenge_last_level_v1';
export const CHALLENGE_START = { year: 2026, month: 11, day: 18 }; // 18/12/2026 (mês 0-based)
export const CHALLENGE_TOTAL_DAYS = 30;
export const CHALLENGE_HANDLE = '@tfhub.design';

export const CONTENT_FORMATS = [
  { id: 'reel', label: 'Reel', color: '#f472b6', hint: '1 por dia' },
  { id: 'stories', label: 'Stories', color: '#a78bfa', hint: '1/dia ou a cada 2 dias' },
  { id: 'carrossel', label: 'Carrossel', color: '#38bdf8', hint: '3 a 7 por semana' },
];

export const LEVEL_TITLES = [
  'Iniciante',
  'Consistência Ativa',
  'Ritmo Criativo',
  'Presença Forte',
  'Referência no Feed',
  'Lenda da Constância',
];

const WEEKDAY_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

function createLocalDate(year, month, day) {
  return new Date(year, month, day, 12, 0, 0, 0);
}

function formatIsoKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateBR(date) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export function buildChallengeDays() {
  const start = createLocalDate(
    CHALLENGE_START.year,
    CHALLENGE_START.month,
    CHALLENGE_START.day
  );
  const days = [];

  for (let i = 0; i < CHALLENGE_TOTAL_DAYS; i += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12, 0, 0, 0);
    const dayNumber = i + 1;
    const weekIndex = Math.floor(i / 7); // 0..3 = Semanas 1..4, 4 = Dias finais (29-30)

    days.push({
      key: formatIsoKey(date),
      dayNumber,
      date,
      dateBR: formatDateBR(date),
      dateShort: `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`,
      weekday: WEEKDAY_SHORT[date.getDay()],
      weekIndex,
    });
  }

  return days;
}

export function buildChallengeWeeks(days = buildChallengeDays()) {
  const definitions = [
    { index: 0, title: 'Semana 1', subtitle: 'Dias 1 a 7', isFinal: false },
    { index: 1, title: 'Semana 2', subtitle: 'Dias 8 a 14', isFinal: false },
    { index: 2, title: 'Semana 3', subtitle: 'Dias 15 a 21', isFinal: false },
    { index: 3, title: 'Semana 4', subtitle: 'Dias 22 a 28', isFinal: false },
    { index: 4, title: 'Dias Finais', subtitle: 'Dias 29 e 30 — Reta final!', isFinal: true },
  ];

  return definitions.map((def) => {
    const weekDays = days.filter((d) => d.weekIndex === def.index);
    return {
      ...def,
      days: weekDays,
      rangeLabel: weekDays.length > 0
        ? `${weekDays[0].dateShort} a ${weekDays[weekDays.length - 1].dateShort}`
        : '',
    };
  });
}

export function getTodayDayInfo(days = buildChallengeDays()) {
  const now = new Date();
  const todayLocal = createLocalDate(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = formatIsoKey(todayLocal);

  const exactMatch = days.find((d) => d.key === todayKey);
  if (exactMatch) {
    return {
      status: 'active', // 'before' | 'active' | 'after'
      day: exactMatch,
      dayNumber: exactMatch.dayNumber,
      weekIndex: exactMatch.weekIndex,
      daysUntilStart: 0,
      todayKey,
    };
  }

  const firstDay = days[0].date;
  const lastDay = days[days.length - 1].date;

  if (todayLocal < firstDay) {
    const diffMs = firstDay.getTime() - todayLocal.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return {
      status: 'before',
      day: days[0],
      dayNumber: 0,
      weekIndex: 0,
      daysUntilStart: diffDays,
      todayKey,
    };
  }

  return {
    status: 'after',
    day: days[days.length - 1],
    dayNumber: CHALLENGE_TOTAL_DAYS,
    weekIndex: 4,
    daysUntilStart: 0,
    todayKey,
    endedOn: formatDateBR(lastDay),
  };
}

export function createEmptyEntry() {
  return {
    formats: [],
    note: '',
    completed: false,
    updatedAt: null,
  };
}

export function loadChallengeEntries() {
  try {
    const raw = localStorage.getItem(CHALLENGE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed;
  } catch {
    return {};
  }
}

export function saveChallengeEntries(entries) {
  try {
    localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

export function loadLastCelebratedLevel() {
  try {
    const raw = localStorage.getItem(CHALLENGE_LAST_LEVEL_KEY);
    const num = parseInt(raw || '1', 10);
    return Number.isFinite(num) && num >= 1 ? num : 1;
  } catch {
    return 1;
  }
}

export function saveLastCelebratedLevel(level) {
  try {
    localStorage.setItem(CHALLENGE_LAST_LEVEL_KEY, String(level));
  } catch {
    // ignore storage quota errors
  }
}

export function getChallengeSummary(entriesInput) {
  const entries = entriesInput ?? loadChallengeEntries();
  const days = buildChallengeDays();
  const weeks = buildChallengeWeeks(days);
  const todayInfo = getTodayDayInfo(days);

  const completedTotal = days.filter((d) => Boolean(entries[d.key]?.completed)).length;
  const completedWeeksCount = weeks.filter(
    (week) => week.days.length > 0 && week.days.every((d) => Boolean(entries[d.key]?.completed))
  ).length;

  // Começa no Nível 1 e sobe 1 nível a cada bloco/semana concluído por inteiro
  const level = 1 + completedWeeksCount;
  const levelTitle = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  const activeWeek = weeks[todayInfo.weekIndex] || weeks[0];
  const weekCompleted = activeWeek.days.filter((d) => Boolean(entries[d.key]?.completed)).length;
  const weekTotal = activeWeek.days.length;

  return {
    level,
    levelTitle,
    completedWeeksCount,
    totalWeeksCount: weeks.length,
    completedTotal,
    totalDays: CHALLENGE_TOTAL_DAYS,
    totalPercent: Math.round((completedTotal / CHALLENGE_TOTAL_DAYS) * 100),
    activeWeekTitle: activeWeek.title,
    weekCompleted,
    weekTotal,
    weekPercent: weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0,
    todayInfo,
  };
}
