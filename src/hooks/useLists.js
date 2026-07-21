// src/hooks/useLists.js
import { useEffect, useMemo, useState } from 'react';
import { getAuth } from '@react-native-firebase/auth';
import { subscribeLists } from '../services/listsService';

export default function useLists() {
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uid = getAuth().currentUser?.uid;
    if (!uid) {
      setLists([]);
      setLoading(false);
      return undefined;
    }

    const unsubscribe = subscribeLists(
      uid,
      (nextLists) => {
        setLists(nextLists);
        setLoading(false);
      },
      () => setLoading(false),
    );

    return unsubscribe;
  }, []);

  const listsById = useMemo(() => {
    const map = {};
    lists.forEach((l) => { map[l.id] = l; });
    return map;
  }, [lists]);

  return { lists, listsById, loading };
}
