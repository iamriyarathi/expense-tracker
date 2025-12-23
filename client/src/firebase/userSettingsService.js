// src/firebase/userSettingsService.js
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "./firebaseConfig";

/**
 * Save (merge) settings for a user
 * Document path: userSettings/{uid}
 * settings is an object like { currency: "INR", theme: "dark" }
 */
export async function saveUserSettings(uid, settings) {
  if (!uid) throw new Error("saveUserSettings: missing uid");
  const ref = doc(db, "userSettings", uid);
  await setDoc(ref, settings, { merge: true });
}

/**
 * Get settings for a user
 * Returns an object or null
 */
export async function getUserSettings(uid) {
  if (!uid) return null;
  const ref = doc(db, "userSettings", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data();
}
