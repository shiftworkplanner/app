// src/utils/recurrence.js
// Pure functions for computing task buckets/occurrences. No Firestore imports —
// keep this testable in isolation.
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';

dayjs.extend(isoWeek);

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const pad2 = (n) => String(n).padStart(2, '0');

export function formatDate(date) {
  return dayjs(date).format('YYYY-MM-DD');
}

export function daysInMonth(year, monthIndex) {
  return dayjs(`${year}-${pad2(monthIndex + 1)}-01`).daysInMonth();
}

// Clamp a target day-of-month (1-31) to the last valid day of the given
// year/month, e.g. day 31 in February -> 28 (or 29).
export function clampDayOfMonth(year, monthIndex, day) {
  return Math.min(day, daysInMonth(year, monthIndex));
}

export function getWeekKey(date) {
  const d = dayjs(date);
  return `${d.isoWeekYear()}-W${pad2(d.isoWeek())}`;
}

export function getMonthKey(date) {
  return dayjs(date).format('YYYY-MM');
}

export function getYearKey(date) {
  return dayjs(date).format('YYYY');
}

// Returns 'YYYY-MM' if `date` falls within the task's configured month,
// otherwise null (the task is not active in the current period at all).
export function getYearlyMonthKey(task, date) {
  const d = dayjs(date);
  if (d.month() !== task.repeatMonth) return null;
  return getMonthKey(d);
}

// Period key for *_list repeat types. Returns null when the task has no
// active period right now (only possible for yearly_month, outside its month).
export function getPeriodKeyForTask(task, now) {
  switch (task.repeatType) {
    case 'weekly_list':
      return getWeekKey(now);
    case 'monthly_list':
      return getMonthKey(now);
    case 'yearly_list':
      return getYearKey(now);
    case 'yearly_month':
      return getYearlyMonthKey(task, now);
    default:
      return null;
  }
}

// Single source of truth for "what is this *_list task's state THIS period" —
// resets status AND assignedDate together the moment the stored period key
// goes stale, so an old "moved to Thursday" can never leak into a new period.
export function deriveEffectivePeriodState(task, now) {
  const periodKey = getPeriodKeyForTask(task, now);
  if (!periodKey) return null;

  if (task.currentPeriodKey === periodKey) {
    return {
      periodKey,
      status: task.periodStatus || 'pending',
      assignedDate: task.periodAssignedDate || null,
    };
  }
  return { periodKey, status: 'pending', assignedDate: null };
}

// Does a fixed-day repeat type (everyday/weekly_set/monthly_set/yearly_set)
// fall due on this exact calendar date?
export function isScheduledOn(task, dateStr) {
  const d = dayjs(dateStr);
  switch (task.repeatType) {
    case 'everyday':
      return true;
    case 'weekly_set': {
      const mon0 = (d.day() + 6) % 7; // dayjs: 0=Sun..6=Sat -> 0=Mon..6=Sun
      return mon0 === task.repeatWeekday;
    }
    case 'monthly_set': {
      const expected = clampDayOfMonth(d.year(), d.month(), task.repeatDayOfMonth);
      return d.date() === expected;
    }
    case 'yearly_set': {
      if (d.month() !== task.repeatMonth) return false;
      const expected = clampDayOfMonth(d.year(), task.repeatMonth, task.repeatDay);
      return d.date() === expected;
    }
    default:
      return false;
  }
}

// Walk backward from `dateStr` to find the most recent date (inclusive) this
// fixed-day task was scheduled on. Bounded lookback (yearly needs up to ~366).
export function getMostRecentScheduledOnOrBefore(task, dateStr, lookbackDays = 370) {
  if (task.repeatType === 'everyday') return dateStr;
  let cursor = dayjs(dateStr);
  for (let i = 0; i <= lookbackDays; i += 1) {
    const cursorStr = formatDate(cursor);
    if (isScheduledOn(task, cursorStr)) return cursorStr;
    cursor = cursor.subtract(1, 'day');
  }
  return null;
}

// Single source of truth for fixed-day repeat state: which concrete date is
// "the" instance as of now, whether it's done, whether tomorrow is also due.
export function deriveFixedOccurrenceState(task, now) {
  const todayStr = formatDate(now);
  const tomorrowStr = formatDate(dayjs(now).add(1, 'day'));
  const mostRecentDate = getMostRecentScheduledOnOrBefore(task, todayStr);

  if (!mostRecentDate) {
    return { mostRecentDate: null, completed: false, bucket: null, dueTomorrow: false };
  }

  const completed = task.lastOccurrenceDate === mostRecentDate && !!task.lastOccurrenceCompleted;
  const dueTomorrow = task.repeatType !== 'everyday' && isScheduledOn(task, tomorrowStr);

  let bucket;
  if (completed) {
    bucket = 'done';
  } else if (mostRecentDate === todayStr || task.repeatType === 'everyday') {
    bucket = 'today'; // everyday tasks are never "overdue" — each day is fresh
  } else {
    bucket = 'overdue';
  }

  return { mostRecentDate, completed, bucket, dueTomorrow, todayStr, tomorrowStr };
}

const FIXED_TYPES = ['everyday', 'weekly_set', 'monthly_set', 'yearly_set'];

// Buckets every task for the My Day screen: overdue / today / weekly / tomorrow / completed.
// "weekly" here means: weekly_list tasks not yet assigned to a day this week
// (assigned-to-today ones surface under `today` instead).
export function bucketTasksForMyDay(tasks, now = new Date()) {
  const todayStr = formatDate(now);
  const buckets = { overdue: [], today: [], weekly: [], tomorrow: [], completed: [] };

  tasks.forEach((task) => {
    if (task.repeatType === 'none') {
      if (task.completed) {
        buckets.completed.push(task);
        return;
      }
      if (!task.dueDate) return;
      const dueStr = formatDate(task.dueDate);
      if (dueStr < todayStr) buckets.overdue.push(task);
      else if (dueStr === todayStr) buckets.today.push(task);
      else if (dueStr === formatDate(dayjs(now).add(1, 'day'))) buckets.tomorrow.push(task);
      return;
    }

    if (FIXED_TYPES.includes(task.repeatType)) {
      const state = deriveFixedOccurrenceState(task, now);
      if (!state.mostRecentDate) return;
      const enriched = { ...task, ...state, completed: state.completed };
      if (state.bucket === 'today') buckets.today.push(enriched);
      else if (state.bucket === 'overdue') buckets.overdue.push(enriched);
      else if (state.bucket === 'done') buckets.completed.push(enriched);
      if (state.dueTomorrow) buckets.tomorrow.push({ ...task, ...state });
      return;
    }

    if (task.repeatType === 'weekly_list') {
      const periodState = deriveEffectivePeriodState(task, now);
      if (!periodState) return;
      const enriched = { ...task, ...periodState };
      if (periodState.status === 'done') {
        buckets.completed.push(enriched);
      } else if (periodState.status === 'pending' && periodState.assignedDate === todayStr) {
        buckets.today.push(enriched);
      } else if (periodState.status === 'pending' && !periodState.assignedDate) {
        buckets.weekly.push(enriched);
      }
      // status === 'skipped', or assigned to a different day: not shown on My Day
    }
  });

  return buckets;
}

// Unified "is this task currently completed, and what's its live period/occurrence
// info" — used by screens (All Tasks, Project Lists counts) that show every task
// in one flat list rather than bucketing by section.
export function enrichTaskForDisplay(task, now = new Date()) {
  if (task.repeatType === 'none') {
    return { ...task, completed: !!task.completed };
  }
  if (FIXED_TYPES.includes(task.repeatType)) {
    const state = deriveFixedOccurrenceState(task, now);
    return { ...task, ...state, completed: state.completed };
  }
  const periodState = deriveEffectivePeriodState(task, now);
  if (!periodState) return { ...task, completed: false, inactive: true };
  return { ...task, ...periodState, completed: periodState.status === 'done' };
}

// Shared by Weekly/Monthly/Yearly screens: buckets *_list tasks (filtered to
// `repeatTypes`) into pending / done / skipped for the current period.
export function bucketTasksForPeriodScreen(tasks, now, repeatTypes) {
  const result = { pending: [], done: [], skipped: [] };
  tasks
    .filter((t) => repeatTypes.includes(t.repeatType))
    .forEach((task) => {
      const periodState = deriveEffectivePeriodState(task, now);
      if (!periodState) return; // e.g. yearly_month outside its active month
      const enriched = { ...task, ...periodState };
      if (periodState.status === 'done') result.done.push(enriched);
      else if (periodState.status === 'skipped') result.skipped.push(enriched);
      else result.pending.push(enriched);
    });
  return result;
}

// Mon..Sun chips for the current ISO week, used by the weekly "assign a day" modal.
export function getCurrentWeekDayOptions(now = new Date()) {
  const monday = dayjs(now).isoWeekday(1);
  return WEEKDAYS.map((label, i) => ({
    label,
    dateStr: formatDate(monday.add(i, 'day')),
  }));
}

// [minDate, maxDate] ('YYYY-MM-DD') bounds for the calendar-based assign-a-date
// modal used by Monthly/Yearly screens.
export function getCurrentMonthRange(now = new Date()) {
  const start = dayjs(now).startOf('month');
  const end = dayjs(now).endOf('month');
  return { minDate: formatDate(start), maxDate: formatDate(end) };
}

export function getCurrentYearRange(now = new Date()) {
  const start = dayjs(now).startOf('year');
  const end = dayjs(now).endOf('year');
  return { minDate: formatDate(start), maxDate: formatDate(end) };
}

export function getYearlyMonthRange(task, now = new Date()) {
  const year = dayjs(now).year();
  const start = dayjs(`${year}-${pad2(task.repeatMonth + 1)}-01`);
  return { minDate: formatDate(start), maxDate: formatDate(start.endOf('month')) };
}
