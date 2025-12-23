import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

import { getExpenses, deleteExpense } from "../firebase/expenseService";
import { getUserSettings } from "../firebase/userSettingsService";
import { formatINR } from "../utils/formatINR";
import categories from "../utils/categories";

function AllExpenses() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // User settings
  const [currency, setCurrency] = useState("INR");

  // Filters
  const [filterCategory, setFilterCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [search, setSearch] = useState("");

  // Sorting
  const [sortBy, setSortBy] = useState("");

  // Load user settings (theme + currency)
  useEffect(() => {
    if (!user) return;

    const loadSettings = async () => {
      const settings = await getUserSettings(user.uid);

      // Apply Theme
      const theme = settings?.theme || "light";
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(theme);

      // Apply Currency
      setCurrency(settings?.currency || "INR");
    };

    loadSettings();
  }, [user]);

  // Load expenses
  useEffect(() => {
    if (!user) return;

    const fetchExpenses = async () => {
      try {
        const data = await getExpenses(user.uid);
        setExpenses(data);
      } catch (err) {
        alert("Failed to fetch expenses: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [user]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await deleteExpense(id);
        setExpenses((prev) => prev.filter((exp) => exp.id !== id));
      } catch (err) {
        alert("Failed to delete expense: " + err.message);
      }
    }
  };

  if (loading) return <div className="p-6 dark:text-white">Loading...</div>;

  // ============================
  // APPLY FILTERS + SORTING
  // ============================
  const filteredExpenses = expenses
    .filter((exp) =>
      search.trim()
        ? exp.title.toLowerCase().includes(search.toLowerCase())
        : true
    )
    .filter((exp) =>
      filterCategory ? exp.category === filterCategory : true
    )
    .filter((exp) => {
      const expDate = new Date(exp.date.seconds * 1000);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && expDate < start) return false;
      if (end && expDate > end) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "date-desc") return b.date.seconds - a.date.seconds;
      if (sortBy === "date-asc") return a.date.seconds - b.date.seconds;
      if (sortBy === "amount-desc") return b.amount - a.amount;
      if (sortBy === "amount-asc") return a.amount - b.amount;
      if (sortBy === "title-asc") return a.title.localeCompare(b.title);
      if (sortBy === "title-desc") return b.title.localeCompare(a.title);
      return 0;
    });

  return (
    <div className="p-6 transition-all duration-200">
      <h1 className="text-3xl font-bold mb-4 dark:text-white">All Expenses</h1>

      {/* FILTERS */}
      <div className="flex flex-wrap gap-3 mb-4 items-end">
        {/* Search */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium dark:text-gray-300">Search</label>
          <input
            type="text"
            className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category */}
        <div className="flex-1 min-w-[120px]">
          <label className="block text-sm font-medium dark:text-gray-300">Category</label>
          <select
            className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">All</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div className="flex-1 min-w-[130px]">
          <label className="block text-sm font-medium dark:text-gray-300">From</label>
          <input
            type="date"
            className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        {/* End Date */}
        <div className="flex-1 min-w-[130px]">
          <label className="block text-sm font-medium dark:text-gray-300">To</label>
          <input
            type="date"
            className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        {/* Reset */}
        <button
          onClick={() => {
            setFilterCategory("");
            setStartDate("");
            setEndDate("");
            setSearch("");
            setSortBy("");
          }}
          className="bg-gray-600 px-3 py-2 rounded text-white hover:bg-gray-700 transition-all duration-200"
        >
          Reset
        </button>

        {/* Sort */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium dark:text-gray-300">Sort By</label>
          <select
            className="border p-2 rounded w-full dark:bg-gray-700 dark:text-white"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="">None</option>
            <option value="date-desc">Date: Newest → Oldest</option>
            <option value="date-asc">Date: Oldest → Newest</option>
            <option value="amount-desc">Amount: High → Low</option>
            <option value="amount-asc">Amount: Low → High</option>
            <option value="title-asc">Title: A → Z</option>
            <option value="title-desc">Title: Z → A</option>
          </select>
        </div>
      </div>

      {/* LIST OF EXPENSES */}
      {filteredExpenses.length === 0 ? (
        <p className="dark:text-gray-300">No expenses found.</p>
      ) : (
        <div className="space-y-3">
          {filteredExpenses.map((exp) => (
            <div
              key={exp.id}
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center border p-3 rounded bg-white dark:bg-gray-800 shadow transition-all duration-200"
            >
              <div className="flex-1">
                <h2 className="font-bold text-lg dark:text-white">{exp.title}</h2>
                <p className="text-green-700 font-semibold dark:text-green-400">
                  {formatINR(exp.amount, currency)}
                </p>
                <p className="dark:text-gray-300">Category: {exp.category}</p>
                <p className="text-gray-500 text-sm dark:text-gray-400">
                  Date: {new Date(exp.date.seconds * 1000).toLocaleDateString()}
                </p>
              </div>

              <div className="flex gap-2 mt-2 sm:mt-0">
                <button
                  onClick={() => navigate(`/edit-expense/${exp.id}`)}
                  className="bg-yellow-500 px-3 py-1 rounded text-white hover:bg-yellow-600 transition-all duration-200"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(exp.id)}
                  className="bg-red-500 px-3 py-1 rounded text-white hover:bg-red-600 transition-all duration-200"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AllExpenses;
