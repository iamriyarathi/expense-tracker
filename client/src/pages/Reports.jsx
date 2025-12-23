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
  PieChart,
  Pie,
  Cell,
} from "recharts";

function Reports() {
  const { user } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [currency, setCurrency] = useState("INR");

  // Month comparison
  const [month1, setMonth1] = useState(new Date().getMonth());
  const [month2, setMonth2] = useState(new Date().getMonth() - 1);

  /* ================= LOAD SETTINGS ================= */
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

  /* ================= LOAD EXPENSES ================= */
  useEffect(() => {
    if (!user) return;

    const loadExpenses = async () => {
      const data = await getExpenses(user.uid);
      setExpenses(data);
    };

    loadExpenses();
  }, [user]);

  /* ================= MONTHLY TOTALS ================= */
  const getMonthTotal = (monthIndex) =>
    expenses
      .filter(
        (exp) =>
          new Date(exp.date.seconds * 1000).getMonth() === monthIndex
      )
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

  const comparisonData = [
    {
      month: new Date(0, month1).toLocaleString("default", { month: "short" }),
      total: getMonthTotal(month1),
    },
    {
      month: new Date(0, month2).toLocaleString("default", { month: "short" }),
      total: getMonthTotal(month2),
    },
  ];

  /* ================= CATEGORY TOTALS ================= */
  const categoryTotals = {};
  expenses.forEach((exp) => {
    categoryTotals[exp.category] =
      (categoryTotals[exp.category] || 0) + Number(exp.amount);
  });

  const pieData = Object.keys(categoryTotals).map((cat) => ({
    name: cat,
    value: categoryTotals[cat],
  }));

  const COLORS = ["#6366f1", "#22c55e", "#facc15", "#f97316", "#06b6d4"];
  const isDark = document.documentElement.classList.contains("dark");

  return (
    <div className="p-6 transition-all duration-200">
      <h1 className="text-3xl font-bold dark:text-white">Reports</h1>
      <p className="mt-2 dark:text-gray-300">
        Compare your monthly and category-wise spending
      </p>

      {/* ================= MONTH SELECT ================= */}
      <div className="mt-6 flex gap-4 flex-wrap bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <div>
          <label className="block text-sm dark:text-gray-300">Month 1</label>
          <select
            className="border p-2 rounded dark:bg-gray-700 dark:text-white"
            value={month1}
            onChange={(e) => setMonth1(Number(e.target.value))}
          >
            {[...Array(12).keys()].map((m) => (
              <option key={m} value={m}>
                {new Date(0, m).toLocaleString("default", { month: "long" })}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm dark:text-gray-300">Month 2</label>
          <select
            className="border p-2 rounded dark:bg-gray-700 dark:text-white"
            value={month2}
            onChange={(e) => setMonth2(Number(e.target.value))}
          >
            {[...Array(12).keys()].map((m) => (
              <option key={m} value={m}>
                {new Date(0, m).toLocaleString("default", { month: "long" })}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ================= COMPARISON CHART ================= */}
      <div className="mt-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-3 dark:text-white">
          Monthly Comparison
        </h2>

        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={comparisonData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDark ? "#555" : "#ccc"}
              />
              <XAxis dataKey="month" stroke={isDark ? "#fff" : "#000"} />
              <YAxis stroke={isDark ? "#fff" : "#000"} />
              <Tooltip formatter={(v) => formatINR(v, currency)} />
              <Legend />
              <Bar dataKey="total" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ================= PIE CHART ================= */}
      <div className="mt-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-3 dark:text-white">
          Category Distribution
        </h2>

        {pieData.length === 0 ? (
          <p className="dark:text-gray-300">No data available.</p>
        ) : (
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={110}
                  label
                >
                  {pieData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatINR(v, currency)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
