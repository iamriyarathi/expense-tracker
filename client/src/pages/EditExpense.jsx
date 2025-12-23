import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { db } from "../firebase/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import categories from "../utils/categories";

function EditExpense() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch the existing expense
  useEffect(() => {
    if (!user) return;

    const fetchExpense = async () => {
      try {
        const docRef = doc(db, "expenses", id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          alert("Expense not found!");
          navigate("/all-expenses");
          return;
        }

        const data = docSnap.data();

        // Restrict editing to owner only
        if (data.userId !== user.uid) {
          alert("You are not authorized to edit this expense.");
          navigate("/all-expenses");
          return;
        }

        // Fill fields
        setTitle(data.title || "");
        setAmount(data.amount || "");
        setCategory(data.category || "");

        // Convert Firestore timestamp → yyyy-mm-dd
        if (data.date?.seconds) {
          setDate(new Date(data.date.seconds * 1000).toISOString().split("T")[0]);
        }
      } catch (err) {
        alert("Failed to fetch expense: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchExpense();
  }, [id, user, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!title || !amount || !category || !date) {
      alert("Please fill all fields.");
      return;
    }

    try {
      const docRef = doc(db, "expenses", id);

      await updateDoc(docRef, {
        title,
        amount: parseFloat(amount),
        category,
        date: new Date(date),
      });

      alert("Expense updated successfully!");
      navigate("/all-expenses");
    } catch (err) {
      alert("Failed to update expense: " + err.message);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-4">Edit Expense</h1>

      <form onSubmit={handleUpdate} className="space-y-4">
        <input
          type="text"
          placeholder="Title"
          className="w-full p-2 border rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="number"
          placeholder="Amount (₹)"
          className="w-full p-2 border rounded"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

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

        <input
          type="date"
          className="w-full p-2 border rounded"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <button
          type="submit"
          className="w-full bg-green-600 text-white p-2 rounded"
        >
          Update Expense
        </button>
      </form>
    </div>
  );
}

export default EditExpense;
