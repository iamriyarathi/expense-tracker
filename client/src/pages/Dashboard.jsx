import React, { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import { getExpenses } from "../firebase/expenseService";
import { getUserSettings, saveUserSettings } from "../firebase/userSettingsService";
import { formatINR } from "../utils/formatINR";
import { Wallet, Calendar, TrendingUp } from "lucide-react";


import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function Dashboard() {
  const { user } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [currency, setCurrency] = useState("INR");
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [editBudget, setEditBudget] = useState(false);

  /* =========================
     Load user settings
  ========================= */
  useEffect(() => {
    if (!user) return;

    const loadSettings = async () => {
      const settings = await getUserSettings(user.uid);

      // Theme
      const theme = settings?.theme || "light";
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(theme);

      // Currency + Budget
      setCurrency(settings?.currency || "INR");
      setMonthlyBudget(Number(settings?.monthlyBudget || 0));
    };

    loadSettings();
  }, [user]);

  /* =========================
     Load expenses
  ========================= */
  useEffect(() => {
    if (!user) return;

    const fetchExpenses = async () => {
      try {
        const data = await getExpenses(user.uid);
        setExpenses(data);
      } catch (err) {
        alert("Failed to fetch expenses: " + err.message);
      }
    };

    fetchExpenses();
  }, [user]);

  /* =========================
     Calculations
  ========================= */
  const totalSpent = expenses.reduce((a, e) => a + Number(e.amount), 0);

  const currentMonth = new Date().getMonth();
  const monthlyTotal = expenses
    .filter(e => new Date(e.date.seconds * 1000).getMonth() === currentMonth)
    .reduce((a, e) => a + Number(e.amount), 0);

  const remainingBudget = Math.max(monthlyBudget - monthlyTotal, 0);
  const budgetPercent =
    monthlyBudget > 0
      ? Math.min((monthlyTotal / monthlyBudget) * 100, 100)
      : 0;

  /* Category totals */
  const categoryTotals = {};
  expenses.forEach(e => {
    categoryTotals[e.category] =
      (categoryTotals[e.category] || 0) + Number(e.amount);
  });

  const highestCategory =
    Object.keys(categoryTotals).length > 0
      ? Object.keys(categoryTotals).reduce((a, b) =>
          categoryTotals[a] > categoryTotals[b] ? a : b
        )
      : "N/A";

  /* =========================
     Chart data
  ========================= */
  const monthNames = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];

  const monthlyData = monthNames.map((m, i) => ({
    month: m,
    total: expenses
      .filter(e => new Date(e.date.seconds * 1000).getMonth() === i)
      .reduce((a, e) => a + Number(e.amount), 0),
  }));

  const pieData = Object.keys(categoryTotals).map(cat => ({
    name: cat,
    value: categoryTotals[cat],
  }));

  const COLORS = ["#6366f1", "#22c55e", "#facc15", "#f97316", "#06b6d4"];

  const isDark = document.documentElement.classList.contains("dark");

  return (
    <div className="p-6 transition-all duration-200">
      <h1 className="text-3xl font-bold dark:text-white">Dashboard</h1>
      <p className="mt-2 dark:text-gray-300">
        Welcome, {user?.email}
      </p>

      {/* ================= SUMMARY ================= */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">

  {/* Total Spent */}
  <div className="p-5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg hover:scale-[1.02] transition">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm opacity-80">Total Spent</p>
        <h2 className="text-3xl font-bold">
          {formatINR(totalSpent, currency)}
        </h2>
      </div>
      <Wallet size={36} />
    </div>
  </div>

  {/* This Month */}
  <div className="p-5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg hover:scale-[1.02] transition">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm opacity-80">This Month</p>
        <h2 className="text-3xl font-bold">
          {formatINR(monthlyTotal, currency)}
        </h2>
      </div>
      <Calendar size={36} />
    </div>
  </div>

  {/* Highest Category */}
  <div className="p-5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg hover:scale-[1.02] transition">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm opacity-80">Top Category</p>
        <h2 className="text-2xl font-bold">
          {highestCategory}
        </h2>
      </div>
      <TrendingUp size={36} />
    </div>
  </div>

</div>


      {/* ================= BUDGET ================= */}
      <div className="mt-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="font-semibold text-lg mb-3 dark:text-white">
          Monthly Budget
        </h2>

        {editBudget ? (
          <div className="flex gap-2">
            <input
              type="number"
              className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white"
              value={monthlyBudget}
              onChange={(e) => setMonthlyBudget(e.target.value)}
            />
            <button
              className="bg-green-600 text-white px-4 rounded"
              onClick={async () => {
                await saveUserSettings(user.uid, {
                  monthlyBudget: Number(monthlyBudget),
                });
                setEditBudget(false);
              }}
            >
              Save
            </button>
          </div>
        ) : (
          <div className="flex justify-between items-center">
            <p className="text-xl font-bold dark:text-white">
              {monthlyBudget
                ? formatINR(monthlyBudget, currency)
                : "No budget set"}
            </p>
            <button
              className="text-blue-600 underline"
              onClick={() => setEditBudget(true)}
            >
              {monthlyBudget ? "Edit" : "Set"}
            </button>
          </div>
        )}

        {monthlyBudget > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1 dark:text-gray-300">
              <span>Spent: {formatINR(monthlyTotal, currency)}</span>
              <span>Remaining: {formatINR(remainingBudget, currency)}</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 h-3 rounded">
              <div
                className={`h-3 rounded ${
                  budgetPercent >= 90 ? "bg-red-500" : "bg-green-500"
                }`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ================= LINE CHART ================= */}
      <div className="mt-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="font-semibold text-lg mb-2 dark:text-white">
          Monthly Expense Trend
        </h2>
        <div style={{ height: 280 }}>
          <ResponsiveContainer>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#555" : "#ccc"} />
              <XAxis dataKey="month" stroke={isDark ? "#fff" : "#000"} />
              <YAxis stroke={isDark ? "#fff" : "#000"} />
              <Tooltip formatter={(v) => formatINR(v, currency)} />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ================= PIE CHART ================= */}
      <div className="mt-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow">
        <h2 className="font-semibold text-lg mb-2 dark:text-white">
          Spending by Category
        </h2>

        {pieData.length === 0 ? (
          <p className="dark:text-gray-300">No data to display.</p>
        ) : (
          <div style={{ height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pieData} dataKey="value" label outerRadius={100}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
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

export default Dashboard;
