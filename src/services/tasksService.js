// src/services/tasksService.js
import {
  addDoc,
  onSnapshot,
  query,
  where,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from '@react-native-firebase/firestore';
import { userTasksCollection, userTaskDocRef } from './firestore';

const REPEAT_TYPES = [
  'none', 'everyday', 'weekly_set', 'weekly_list',
  'monthly_set', 'monthly_list', 'yearly_set', 'yearly_month', 'yearly_list',
];

export function subscribeTasks(uid, onNext, onError) {
  const q = query(userTasksCollection(uid), where('archived', '==', false));
  return onSnapshot(
    q,
    (snapshot) => {
      const tasks = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          dueDate: data.dueDate instanceof Timestamp ? data.dueDate.toDate() : data.dueDate || null,
        };
      });
      onNext(tasks);
    },
    onError,
  );
}

export function createTask(uid, input) {
  if (!REPEAT_TYPES.includes(input.repeatType)) {
    throw new Error(`Unknown repeatType: ${input.repeatType}`);
  }

  const payload = {
    title: input.title,
    notes: input.notes || null,
    priority: input.priority || 'normal',
    starred: !!input.starred,
    listId: input.listId || null,
    repeatType: input.repeatType,
    repeatWeekday: input.repeatWeekday ?? null,
    repeatDayOfMonth: input.repeatDayOfMonth ?? null,
    repeatMonth: input.repeatMonth ?? null,
    repeatDay: input.repeatDay ?? null,
    dueDate: input.dueDate ? Timestamp.fromDate(new Date(input.dueDate)) : null,
    time: input.time || null,
    completed: false,
    lastOccurrenceDate: null,
    lastOccurrenceCompleted: false,
    currentPeriodKey: null,
    periodStatus: null,
    periodAssignedDate: null,
    archived: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  return addDoc(userTasksCollection(uid), payload);
}

export function updateTask(uid, taskId, patch) {
  return updateDoc(userTaskDocRef(uid, taskId), { ...patch, updatedAt: serverTimestamp() });
}

export function archiveTask(uid, taskId) {
  return updateDoc(userTaskDocRef(uid, taskId), { archived: true, updatedAt: serverTimestamp() });
}

export function toggleStarred(uid, taskId, starred) {
  return updateDoc(userTaskDocRef(uid, taskId), { starred, updatedAt: serverTimestamp() });
}

// For repeatType 'none': flips the task's own `completed` flag.
export function toggleOneOffCompletion(uid, taskId, completed) {
  return updateDoc(userTaskDocRef(uid, taskId), { completed, updatedAt: serverTimestamp() });
}

// For everyday/weekly_set/monthly_set/yearly_set: marks the specific calendar
// date's instance done/undone without affecting past or future instances.
export function toggleFixedOccurrence(uid, taskId, { dateStr, completed }) {
  return updateDoc(userTaskDocRef(uid, taskId), {
    lastOccurrenceDate: dateStr,
    lastOccurrenceCompleted: completed,
    updatedAt: serverTimestamp(),
  });
}

// For weekly_list/monthly_list/yearly_list/yearly_month: sets this period's
// status. Always clears periodAssignedDate so "done"/"skip" never leaves a
// stale assigned-day badge behind.
export function setPeriodStatus(uid, taskId, { periodKey, status }) {
  return updateDoc(userTaskDocRef(uid, taskId), {
    currentPeriodKey: periodKey,
    periodStatus: status,
    periodAssignedDate: null,
    updatedAt: serverTimestamp(),
  });
}

// Pins a *_list task to one specific date within the current period only.
export function assignPeriodDate(uid, taskId, { periodKey, dateStr }) {
  return updateDoc(userTaskDocRef(uid, taskId), {
    currentPeriodKey: periodKey,
    periodStatus: 'pending',
    periodAssignedDate: dateStr,
    updatedAt: serverTimestamp(),
  });
}
