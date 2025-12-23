import React, { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { getUserSettings } from "../firebase/userSettingsService";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch categories and apply theme
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        // Load theme from user settings
        const settings = await getUserSettings();
        const theme = settings?.theme || "light";

        document.documentElement.classList.remove("light", "dark");
        document.documentElement.classList.add(theme);

        // Fetch categories
        const categoriesCollection = collection(db, "categories");
        const snapshot = await getDocs(categoriesCollection);

        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          name: doc.data().name,
        }));

        setCategories(data);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleAdd = async () => {
    if (!newCategory.trim()) return;

    try {
      const categoriesCollection = collection(db, "categories");
      const docRef = await addDoc(categoriesCollection, { name: newCategory.trim() });

      setCategories((prev) => [...prev, { id: docRef.id, name: newCategory.trim() }]);
      setNewCategory("");
    } catch (err) {
      alert("Failed to add category: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    try {
      await deleteDoc(doc(db, "categories", id));
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
    } catch (err) {
      alert("Failed to delete category: " + err.message);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-gray-100">Categories</h1>

      {/* Add Category */}
      <div className="flex flex-col md:flex-row gap-2 mb-4">
        <input
          type="text"
          placeholder="New Category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="p-2 border rounded flex-1 dark:bg-gray-700 dark:text-white dark:border-gray-600"
        />
        <button
          onClick={handleAdd}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </div>

      {/* Categories List */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="p-4 border rounded shadow bg-white dark:bg-gray-800 text-center font-semibold relative text-gray-900 dark:text-gray-100"
          >
            {cat.name}

            <button
              onClick={() => handleDelete(cat.id)}
              className="absolute top-1 right-1 text-red-600 dark:text-red-400 text-lg font-bold"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Categories;
