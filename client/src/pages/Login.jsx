<h1 style={{ color: "red" }}>LOGIN PAGE LOADED</h1>

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow w-full max-w-md">
        
        <h1 className="text-2xl font-bold text-center mb-2 dark:text-white">
          Welcome Back 👋
        </h1>

        <p className="text-center text-gray-500 dark:text-gray-300 mb-6">
          Login to manage your expenses
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* 👇 NEW USER SECTION */}
        <div className="mt-6 text-center">
          <p className="text-gray-600 dark:text-gray-300">
            New here?
          </p>

          <Link
            to="/register"
            className="inline-block mt-2 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
          >
            Create New Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
