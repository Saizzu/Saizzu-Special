import React from 'react';

const KEY = 'saizzu_mood_history';
const WEEK_MS = 7 * 86400000;
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function loadMoods() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function saveMood(entry) {
  const cutoff = Date.now() - 30 * 86400000;
  const next = [...loadMoods().filter((m) => m.ts >= cutoff), entry];
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function clearMoods() {
  localStorage.removeItem(KEY);
  return [];
}

function weekDays(moods) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const start = new Date(today.getTime() - (6 - i) * 86400000);
    const end = start.getTime() + 86400000;
    const dayMoods = moods.filter((m) => m.ts >= start.getTime() && m.ts < end);
    const avg = dayMoods.length ? Math.round(dayMoods.reduce((s, m) => s + m.value, 0) / dayMoods.length) : null;
    return { label: DAY[start.getDay()], avg, count: dayMoods.length };
  });
}

function trendText(week) {
  const filled = week.filter((d) => d.avg !== null);
  if (filled.length < 2) return 'Send a few more moods to see your weekly trend ✨';
  const diff = filled[filled.length - 1].avg - filled[0].avg;
  if (diff <= -10) return 'Gussa is cooling down this week — my treats are working! 🥰';
  if (diff >= 10) return 'Gussa is rising this week — more hugs & sweets incoming! 🍮';
  return 'Mood holding steady this week 💕';
}

export default function MoodHistory({ moods, onClear }) {
  const recent = moods.filter((m) => m.ts >= Date.now() - WEEK_MS);
  const week = weekDays(moods);
  const avg = recent.length ? Math.round(recent.reduce((s, m) => s + m.value, 0) / recent.length) : 0;

  return (
    <div data-testid="mood-history" className="mt-6 rounded-2xl p-4 sm:p-5 text-left bg-stone-100/80 dark:bg-white/5 border border-stone-200 dark:border-white/10">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-mono uppercase tracking-wider font-bold text-stone-500 dark:text-rose-200/70">This Week's Gussa Trend</p>
        {recent.length > 0 && (
          <button type="button" data-testid="mood-history-clear" onClick={onClear} className="text-[11px] text-stone-500 hover:text-rose-600 dark:text-rose-200/60 dark:hover:text-rose-300 transition-colors">
            Clear
          </button>
        )}
      </div>

      <div className="flex items-end justify-between gap-1.5 h-24 mb-2" data-testid="mood-history-chart">
        {week.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end h-full" title={d.avg === null ? 'No mood sent' : `${d.avg}% avg • ${d.count} sent`}>
            {d.avg !== null && <span className="text-[10px] font-mono text-stone-600 dark:text-rose-100/80 mb-0.5">{d.avg}</span>}
            <div
              className="w-full max-w-[28px] rounded-t-md transition-[height] duration-500"
              style={{ height: d.avg === null ? '3px' : `${Math.max(d.avg, 6)}%`, background: d.avg === null ? 'rgba(120,113,108,0.25)' : `linear-gradient(to top, #fb7185, ${d.avg >= 80 ? '#dc143c' : '#f43f5e'})` }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between gap-1.5 text-[10px] font-mono text-stone-500 dark:text-rose-200/60 mb-3">
        {week.map((d, i) => <span key={i} className="flex-1 text-center">{d.label}</span>)}
      </div>

      <p data-testid="mood-history-summary" className="text-sm text-stone-700 dark:text-rose-100/90">
        {recent.length ? `${recent.length} mood${recent.length > 1 ? 's' : ''} sent this week • ${avg}% average gussa` : 'No moods sent yet this week.'}
      </p>
      <p data-testid="mood-history-trend" className="text-xs text-stone-500 dark:text-rose-200/70 mt-1">{trendText(week)}</p>
    </div>
  );
}
