import { db } from "./firebaseConfig";
import { doc, getDoc, setDoc } from "firebase/firestore";

// GET profile
export const getUserProfile = async (uid) => {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
};

// SAVE / UPDATE profile
export const saveUserProfile = async (uid, data) => {
  const ref = doc(db, "users", uid);
  await setDoc(ref, data, { merge: true });
};
