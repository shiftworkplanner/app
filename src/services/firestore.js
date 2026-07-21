// src/services/firestore.js
import { getApp } from '@react-native-firebase/app';
import { getFirestore, collection, doc } from '@react-native-firebase/firestore';

let dbInstance = null;

export function db() {
  if (!dbInstance) {
    dbInstance = getFirestore(getApp());
  }
  return dbInstance;
}

export function userDocRef(uid) {
  return doc(db(), 'users', uid);
}

export function userTasksCollection(uid) {
  return collection(db(), 'users', uid, 'tasks');
}

export function userListsCollection(uid) {
  return collection(db(), 'users', uid, 'lists');
}

export function userTaskDocRef(uid, taskId) {
  return doc(db(), 'users', uid, 'tasks', taskId);
}

export function userListDocRef(uid, listId) {
  return doc(db(), 'users', uid, 'lists', listId);
}
