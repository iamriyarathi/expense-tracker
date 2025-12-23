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

function YearComparison() {
  const { user } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [currency, setCurrency] = useState("INR");
  const [years, setYears] = useState([]);

  const [yearA, setYearA] = useState("");
  const [yearB, setYearB] = useState("");

  /* ================= Load Settings ================= */
  useEffect(() => {
    if (!user) return;

    const loadSettings = async () => {
      const settings = await getUserSettings(user.uid);

      const theme = settings?.theme || "light";
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(theme);

      setCurrency(settings?.currency || "INR");
    };

    loadSettings();
  }, [user]);

  /* ================= Load Expenses ================= */
  useEffect(() => {
    if (!user) return;

    const loadExpenses = async () => {
      const data = await getExpenses(user.uid);
      setExpenses(data);

      // Extract unique years
      const uniqueYears = [
        ...new Set(
          data.map((exp) =>
            new Date(exp.date.seconds * 1000).getFullYear()
          )
        ),
      ].sort();

      setYears(uniqueYears);
      setYearA(uniqueYears[0] || "");
      setYearB(uniqueYears[1] || uniqueYears[0] || "");
    };

    loadExpenses();
  }, [user]);

  /* ================= Year Totals ================= */
  const getYearTotal = (year) =>
    expenses
      .filter(
        (exp) =>
          new Date(exp.date.seconds * 1000).getFullYear() === Number(year)
      )
      .reduce((acc, exp) => acc + Number(exp.amount), 0);

  const comparisonData =
    yearA && yearB
      ? [
          {
            name: String(yearA),
            total: getYearTotal(yearA),
          },
          {
            name: String(yearB),
            total: getYearTotal(yearB),
          },
        ]
      : [];

  const isDark = document.documentElement.classList.contains("dark");

  return (
    <div className="p-6 transition-all duration-200">
      <h1 className="text-3xl font-bold dark:text-white">
        Year vs Year Comparison
      </h1>
      <p className="mt-2 dark:text-gray-300">
        Compare your spending between two years
      </p>

      {/* ================= SELECT YEARS ================= */}
      <div className="mt-6 flex flex-wrap gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <div>
          <label className="block text-sm dark:text-gray-300">
            Year 1
          </label>
          <select
            className="border p-2 rounded dark:bg-gray-700 dark:text-white"
            value={yearA}
            onChange={(e) => setYearA(e.target.value)}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm dark:text-gray-300">
            Year 2
          </label>
          <select
            className="border p-2 rounded dark:bg-gray-700 dark:text-white"
            value={yearB}
            onChange={(e) => setYearB(e.target.value)}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ================= BAR CHART ================= */}
      <div className="mt-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-4 dark:text-white">
          Spending Comparison
        </h2>

        {comparisonData.length === 0 ? (
          <p className="dark:text-gray-300">
            Not enough data to compare.
          </p>
        ) : (
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={comparisonData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? "#555" : "#ccc"}
                />
                <XAxis dataKey="name" stroke={isDark ? "#fff" : "#000"} />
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

export default YearComparison;
