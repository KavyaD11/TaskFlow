function getUtcDateKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

export function getDueDateStatus(value, now = new Date()) {
  if (!value) return { isDueToday: false, isOverdue: false };

  const dueDateKey = getUtcDateKey(value);
  const todayKey = getUtcDateKey(now);

  if (!dueDateKey || !todayKey) {
    return { isDueToday: false, isOverdue: false };
  }

  return {
    isDueToday: dueDateKey === todayKey,
    isOverdue: dueDateKey < todayKey
  };
}
