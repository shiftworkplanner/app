// src/hooks/useTasks.js
import { useEffect, useState } from 'react';
import { getAuth } from '@react-native-firebase/auth';
import { subscribeTasks } from '../services/tasksService';

// Raw tasks from Firestore, live-updating. Bucketing/recurrence math is left
// to src/utils/recurrence.js so screens can compute exactly the buckets they need.
export default function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const uid = getAuth().currentUser?.uid;
    if (!uid) {
      setTasks([]);
      setLoading(false);
      return undefined;
    }

    const unsubscribe = subscribeTasks(
      uid,
      (nextTasks) => {
        setTasks(nextTasks);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  return { tasks, loading, error };
}
