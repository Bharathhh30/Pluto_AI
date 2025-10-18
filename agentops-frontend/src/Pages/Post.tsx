import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

export default function Post() {
  const [searchParams] = useSearchParams();
  const [userId,setUserId] =useState("");
  const [postText, setPostText] = useState("");
  const [connected, setConnected] = useState({
    google: false,
    linkedin: false,
  });


  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    if (!storedUserId) {
      console.error("No userId found in localStorage");
      return;
    }

    setUserId(storedUserId); // or directly use it in your fetch call
    // then call fetchStatus(storedUserId)
  }, []);

  console.log("hi",userId)
  useEffect(() => {
    if (!userId) return;
    console.log("useEffect is running",userId)
    const fetchStatus = async () => {
      try {
        const res = await fetch(
          `http://localhost:4000/api/connections/status?userId=${userId}`
        );
        const data = await res.json();
        if (data.ok) setConnected(data.status);
      } catch (err) {
        console.error("Error fetching connection status:", err);
      }
    };

    fetchStatus();
  }, [userId]);
  console.log("bye")
  const handleConnectGoogle = () => {
    window.location.href = `http://localhost:4000/api/auth/google?userId=${userId}`;
  };

  const handleConnectLinkedin = () => {
    window.location.href = `http://localhost:4000/api/auth/linkedin?userId=${userId}`;
  };

  const handleSubmitPost = async () => {
    const res = await fetch("http://localhost:4000/api/agent/post", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, prompt: postText }),
    });
    const data = await res.json();
    console.log(data);
    if (data.ok) {
      alert("✅ Posted successfully!");
    } else {
      alert("❌ " + JSON.stringify(data.error));
      console.log(data.error)
    }
  };


  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-800 p-6">
      <h1 className="text-3xl font-bold mb-6">Connect & Post</h1>
      <p className="mb-4 text-sm text-gray-500">User ID: {userId}</p>

      <div className="flex gap-4 mb-8">
        <button
          onClick={handleConnectGoogle}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          {connected.google ? "✅ Google Connected" : "Connect Google"}
        </button>

        <button
          onClick={handleConnectLinkedin}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          {connected.linkedin ? "✅ LinkedIn Connected" : "Connect LinkedIn"}
        </button>
      </div>

      <textarea
        className="w-full max-w-md border rounded-lg p-3 text-gray-700 h-32 mb-4 focus:ring-2 focus:ring-blue-400 outline-none"
        placeholder="Write something to post..."
        value={postText}
        onChange={(e) => setPostText(e.target.value)}
      />

      <button
        onClick={handleSubmitPost}
        className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
      >
        Post to LinkedIn
      </button>
    </div>
  );
}
