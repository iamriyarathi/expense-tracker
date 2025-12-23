// src/pages/Settings.jsx
import React, { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getUserSettings, saveUserSettings } from "../firebase/userSettingsService";
import { auth, db } from "../firebase/firebaseConfig";
import { deleteUser } from "firebase/auth";
import { doc, deleteDoc } from "firebase/firestore";

const CURRENCY_OPTIONS = ["INR", "USD", "EUR", "GBP", "JPY"];

function Settings() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("light");
  const [currency, setCurrency] = useState("INR");

  /* =========================
     Load settings from Firestore
  ========================= */
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const settings = await getUserSettings(user.uid);
        if (cancelled) return;

        if (settings?.theme) setTheme(settings.theme);
        if (settings?.currency) setCurrency(settings.currency);
      } catch (err) {
        console.error("Failed to load user settings:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  /* =========================
     Apply theme globally
  ========================= */
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove("light", "dark");
    html.classList.add(theme);
  }, [theme]);

  /* =========================
     Save currency
  ========================= */
  const handleCurrencyChange = async (newCurrency) => {
    setCurrency(newCurrency);
    if (!user) return;

    try {
      await saveUserSettings(user.uid, { currency: newCurrency });
    } catch (err) {
      console.error("Failed to save currency:", err);
      alert("Failed to save currency. Try again.");
    }
  };

  /* =========================
     Save theme
  ========================= */
  const handleThemeChange = async (newTheme) => {
    setTheme(newTheme);
    if (!user) return;

    try {
      await saveUserSettings(user.uid, { theme: newTheme });
    } catch (err) {
      console.error("Failed to save theme:", err);
      alert("Failed to save theme. Try again.");
    }
  };

  /* =========================
     DELETE ACCOUNT (REAL)
  ========================= */
  const handleDeleteAccount = async () => {
    if (!user) return;

    const confirmDelete = window.confirm(
      "This will permanently delete your account and all settings. This action cannot be undone.\n\nDo you want to continue?"
    );

    if (!confirmDelete) return;

    try {
      // 1️⃣ Delete user settings
      await deleteDoc(doc(db, "userSettings", user.uid));

      // 2️⃣ Delete auth user
      await deleteUser(auth.currentUser);

      alert("Your account has been deleted successfully.");
      // Auth state change will redirect user automatically
    } catch (err) {
      console.error("Delete account error:", err);
      alert(
        "For security reasons, please log out and log in again before deleting your account."
      );
    }
  };

  if (loading) return <div className="p-6">Loading settings...</div>;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-4 dark:text-white">Settings</h1>

      {user ? (
        <p className="mb-6 dark:text-gray-300">
          Logged in as: <strong>{user.email}</strong>
        </p>
      ) : (
        <p className="mb-6 text-red-500">You are not logged in.</p>
      )}

      {/* ================= THEME ================= */}
      <div className="mb-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-2 dark:text-white">Theme</h2>

        <select
          className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white"
          value={theme}
          onChange={(e) => handleThemeChange(e.target.value)}
        >
          <option value="light">Light Mode</option>
          <option value="dark">Dark Mode</option>
        </select>
      </div>

      {/* ================= CURRENCY ================= */}
      <div className="mb-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-2 dark:text-white">Currency</h2>

        <select
          className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white"
          value={currency}
          onChange={(e) => handleCurrencyChange(e.target.value)}
        >
          {CURRENCY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}{" "}
              {c === "INR"
                ? "₹"
                : c === "USD"
                ? "$"
                : c === "EUR"
                ? "€"
                : c === "GBP"
                ? "£"
                : c === "JPY"
                ? "¥"
                : ""}
            </option>
          ))}
        </select>

        <p className="text-sm mt-2 text-gray-500 dark:text-gray-300">
          Your preferences are saved to your account and synced across devices.
        </p>
      </div>

      {/* ================= ACCOUNT ================= */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-3 text-red-600">
          Account
        </h2>

        <button
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded w-full transition"
          onClick={handleDeleteAccount}
        >
          Delete My Account
        </button>
      </div>
    </div>
  );
}

export default Settings;
