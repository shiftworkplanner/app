// src/services/listsService.js
import {
  addDoc,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  getDocs,
  where,
  writeBatch,
  serverTimestamp,
} from '@react-native-firebase/firestore';
import { db, userListsCollection, userListDocRef, userTasksCollection, userTaskDocRef } from './firestore';

export function subscribeLists(uid, onNext, onError) {
  const q = query(userListsCollection(uid), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => onNext(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function createList(uid, { name, color, icon }) {
  return addDoc(userListsCollection(uid), {
    name,
    color,
    icon: icon || '📋',
    createdAt: serverTimestamp(),
  });
}

export function updateList(uid, listId, patch) {
  return updateDoc(userListDocRef(uid, listId), patch);
}

// Deletes the list and clears listId on any tasks that referenced it (they
// fall back to "No list" rather than blocking the delete).
export async function deleteList(uid, listId) {
  const tasksWithList = await getDocs(query(userTasksCollection(uid), where('listId', '==', listId)));
  const batch = writeBatch(db());
  tasksWithList.docs.forEach((taskDoc) => {
    batch.update(userTaskDocRef(uid, taskDoc.id), { listId: null });
  });
  batch.delete(userListDocRef(uid, listId));
  await batch.commit();
}
