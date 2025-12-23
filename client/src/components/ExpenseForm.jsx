import React, { useState } from "react";
import categories from "../utils/categories";

function ExpenseForm({ initialData = {}, onSubmit }) {
  const [title, setTitle] = useState(initialData.title || "");
  const [amount, setAmount] = useState(initialData.amount || "");
  const [category, setCategory] = useState(initialData.category || "");
  const [date, setDate] = useState(
    initialData.date
      ? new Date(initialData.date).toISOString().split("T")[0]
      : ""
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title || !amount || !category || !date) {
      alert("Please fill in all fields.");
      return;
    }

    onSubmit({
      title,
      amount: parseFloat(amount),
      category,
      date: new Date(date),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">

      {/* Title */}
      <input
        type="text"
        placeholder="Title"
        className="w-full p-2 border rounded"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      {/* Amount */}
      <input
        type="number"
        placeholder="Amount (₹)"
        className="w-full p-2 border rounded"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      {/* Category Dropdown */}
      <select
        className="w-full p-2 border rounded"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="">Select Category</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      {/* Date */}
      <input
        type="date"
        className="w-full p-2 border rounded"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      {/* Submit */}
      <button
        type="submit"
        className="w-full bg-green-600 text-white p-2 rounded"
      >
        Submit
      </button>

    </form>
  );
}

export default ExpenseForm;
