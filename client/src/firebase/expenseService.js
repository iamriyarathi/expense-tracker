import { db } from "./firebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where
} from "firebase/firestore";

// Collection reference
const expenseCollection = collection(db, "expenses");

// ADD EXPENSE
export const addExpense = async (userId, data) => {
  return await addDoc(expenseCollection, {
    ...data,
    userId,
    createdAt: new Date()
  });
};

// GET ALL EXPENSES FOR USER
export const getExpenses = async (userId) => {
  const q = query(expenseCollection, where("userId", "==", userId));
  const snapshot = await getDocs(q);

  const expenses = snapshot.docs.map((docItem) => ({
    id: docItem.id,
    ...docItem.data(),
  }));

  return expenses;
};

// UPDATE EXPENSE
export const updateExpense = async (id, data) => {
  const docRef = doc(db, "expenses", id);
  await updateDoc(docRef, data);
};

// DELETE EXPENSE
export const deleteExpense = async (id) => {
  const docRef = doc(db, "expenses", id);
  await deleteDoc(docRef);
};
