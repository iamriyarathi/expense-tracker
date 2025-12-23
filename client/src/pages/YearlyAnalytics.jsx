import React, { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getExpenses } from "../firebase/expenseService";
import { getUserSettings } from "../firebase/userSettingsService";
import { formatINR } from "../utils/formatINR";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

function YearlyAnalytics() {
  const { user } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [currency, setCurrency] = useState("INR");
  const [loading, setLoading] = useState(true);

  /* =========================
     Load user settings
  ========================= */
  useEffect(() => {
    if (!user) return;

    const loadSettings = async () => {
      const settings = await getUserSettings(user.uid);

      // Apply theme
      const theme = settings?.theme || "light";
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(theme);

      setCurrency(settings?.currency || "INR");
    };

    loadSettings();
  }, [user]);

  /* =========================
     Load expenses
  ========================= */
  useEffect(() => {
    if (!user) return;

    const loadExpenses = async () => {
      try {
        const data = await getExpenses(user.uid);
        setExpenses(data);
      } catch (error) {
        console.error("Failed to load expenses", error);
      } finally {
        setLoading(false);
      }
    };

    loadExpenses();
  }, [user]);

  /* =========================
     Yearly totals calculation
  ========================= */
  const yearlyTotals = {};

  expenses.forEach((exp) => {
    const year = new Date(exp.date.seconds * 1000).getFullYear();
    yearlyTotals[year] = (yearlyTotals[year] || 0) + Number(exp.amount);
  });

  const yearlyData = Object.keys(yearlyTotals)
    .sort()
    .map((year) => ({
      year,
      total: yearlyTotals[year],
    }));

  const isDark = document.documentElement.classList.contains("dark");

  if (loading) {
    return <div className="p-6">Loading yearly analytics...</div>;
  }

  return (
    <div className="p-6 transition-all duration-200">
      <h1 className="text-3xl font-bold dark:text-white">
        Yearly Analytics
      </h1>
      <p className="mt-2 dark:text-gray-300">
        Overview of your expenses year by year
      </p>

      {/* ================= YEARLY BAR CHART ================= */}
      <div className="mt-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-4 dark:text-white">
          Yearly Spending
        </h2>

        {yearlyData.length === 0 ? (
          <p className="dark:text-gray-300">No expense data available.</p>
        ) : (
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={yearlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? "#555" : "#ccc"}
                />
                <XAxis
                  dataKey="year"
                  stroke={isDark ? "#fff" : "#000"}
                />
                <YAxis stroke={isDark ? "#fff" : "#000"} />
                <Tooltip formatter={(v) => formatINR(v, currency)} />
                <Legend />
                <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

export default YearlyAnalytics;
