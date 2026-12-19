import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, setDoc, deleteDoc, doc } from 'firebase/firestore';
import { auth, db } from './firebase';

export const categories = ['Alimentación', 'Transporte', 'Servicios', 'Entretenimiento', 'Otros'];
export const catColors = ['#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#9CA3AF'];

const col = (name) => collection(db, 'users', auth.currentUser.uid, name);


export function useCollection(name, orderField) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = orderField ? query(col(name), orderBy(orderField, 'desc')) : col(name);
    return onSnapshot(q, (s) => setRows(s.docs.map((d) => ({ ...d.data(), id: d.id }))));
  }, [name, orderField]);
  return rows;
}

export const saveDoc = (name, data, id) =>
  id ? setDoc(doc(db, 'users', auth.currentUser.uid, name, id), data) : addDoc(col(name), data);
export const removeDoc = (name, id) => deleteDoc(doc(db, 'users', auth.currentUser.uid, name, id));

export const money = (v) => '$' + Number(v).toFixed(2);
export const fmtDate = (ms) => new Date(ms).toLocaleDateString('es-MX');
export const thisMonth = (t) => {
  const d = new Date(t.date), n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth();
};
export function spentByCategory(tx) {
  const m = Object.fromEntries(categories.map((c) => [c, 0]));
  tx.filter((t) => t.type === 'egreso' && thisMonth(t)).forEach((t) => (m[t.category] = (m[t.category] || 0) + t.amount));
  return m;
}
