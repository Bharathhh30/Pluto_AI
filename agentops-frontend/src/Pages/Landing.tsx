import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Landing = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Temporary login/signup function
  const handleAuth = async (type: "login" | "signup") => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.post(`http://localhost:4000/api/users/${type}`, {
        email: "test@example.com", // you can replace with form input later
        name: "Test User", // optional
      });

      const { userId } = res.data;
      localStorage.setItem("userId", userId); // store userId for next pages
      navigate("/post"); // redirect to post page
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <h1 className="text-4xl font-bold mb-6 text-center">
        Welcome to LinkedIn & Google Poster
      </h1>
      <p className="text-center mb-8 max-w-md">
        Login or Signup to start connecting your Google Drive and LinkedIn
        accounts to post images automatically.
      </p>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="flex gap-4">
        <button
          onClick={() => handleAuth("login")}
          className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? "Processing..." : "Login"}
        </button>
        <button
          onClick={() => handleAuth("signup")}
          className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700"
          disabled={loading}
        >
          {loading ? "Processing..." : "Signup"}
        </button>
      </div>
    </div>
  );
};

export default Landing;
