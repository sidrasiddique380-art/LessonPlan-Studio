// Small Firestore helpers so page scripts never touch the Firestore SDK directly.
// Sorting/filtering is done in the browser, which keeps us away from Firestore index setup.
import { db } from "./firebase.js";
import {
  collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc, query, where,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Turn a Firestore document into a plain object that includes its id.
const toObject = (snap) => ({ id: snap.id, ...snap.data() });

// Get every document of a collection.
export async function getAll(col) {
  const snap = await getDocs(collection(db, col));
  return snap.docs.map(toObject);
}

// Get one document by id (returns null if it does not exist).
export async function getOne(col, id) {
  const snap = await getDoc(doc(db, col, id));
  return snap.exists() ? toObject(snap) : null;
}

// Get all documents where field === value.
export async function findBy(col, field, value) {
  const snap = await getDocs(query(collection(db, col), where(field, "==", value)));
  return snap.docs.map(toObject);
}

// Create a document with an automatic id. Returns the new id.
export async function addOne(col, data) {
  const ref = await addDoc(collection(db, col), { ...data, createdAt: Date.now() });
  return ref.id;
}

// Create or fully replace a document with a chosen id.
export async function setOne(col, id, data) {
  await setDoc(doc(db, col, id), data);
}

// Change only some fields of an existing document.
export async function updateOne(col, id, data) {
  await updateDoc(doc(db, col, id), { ...data, updatedAt: Date.now() });
}

// Delete a document.
export async function removeOne(col, id) {
  await deleteDoc(doc(db, col, id));
}

// Newest first, for lists that use the createdAt field.
export const newestFirst = (list) => [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
