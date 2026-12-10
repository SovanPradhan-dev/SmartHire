import React, { useEffect, useState } from "react";
import axios from "axios";

const Profile = () => {
  const [currUser, setCurrUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    let storedUser = null;
    try {
      storedUser = JSON.parse(localStorage.getItem("user"));
    } catch {
      storedUser = null;
    }

    if (storedUser?.picture) {
      setCurrUser(storedUser);
    }

    if (!token) {
      if (storedUser && !storedUser.picture) setCurrUser(storedUser);
      return;
    }

    axios
      .get(`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/user/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        const fresh = response.data;
        setCurrUser(fresh);
        localStorage.setItem("user", JSON.stringify(fresh));
      })
      .catch((error) => {
        console.error("Error fetching user profile:", error);
        if (storedUser && !storedUser.picture) setCurrUser(storedUser);
      });
  }, []);

  const displayName =
    currUser?.username || currUser?.name || currUser?.email?.split("@")[0] || "User";
  const avatarUrl =
    currUser?.picture ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0D8ABC&color=fff`;
  const userInitials = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#050505] py-10 px-4">
      <div className="max-w-4xl mx-auto">
        
        <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl p-8 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
          
          <div className="flex flex-col md:flex-row items-center gap-8">
            
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-cyan-500/20">
                {userInitials}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-white">{displayName}</h2>
                <p className="text-gray-400 text-sm">B.Tech CSE (Data Science)</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {}}
                className="px-6 py-2.5 rounded-xl font-bold text-white transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(34,211,238,0.4)] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"
              >
                Edit Profile
              </button>
              <button
                className="px-6 py-2.5 rounded-xl font-bold text-gray-300 transition-all hover:bg-gray-800 bg-gray-800 border border-gray-700"
              >
                Change Password
              </button>
            </div>

          </div>

          <div className="mt-10">
            <h3 className="text-gray-300 text-sm font-semibold uppercase tracking-wider mb-6">
              Account Statistics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#0d0d0d] border border-gray-800 rounded-xl p-6 text-center">
                <h3 className="text-2xl font-bold text-cyan-400 mb-1">{currUser?.interviewsAttended ?? 0}</h3>
                <p className="text-gray-500 text-sm">Interviews Attended</p>
              </div>

              <div className="bg-[#0d0d0d] border border-gray-800 rounded-xl p-6 text-center">
                <h3 className="text-2xl font-bold text-green-400 mb-1">{currUser?.quizScore ?? 0}</h3>
                <p className="text-gray-500 text-sm">Quiz Score</p>
              </div>

              <div className="bg-[#0d0d0d] border border-gray-800 rounded-xl p-6 text-center">
                <h3 className="text-2xl font-bold text-purple-400 mb-1">{currUser?.performanceRating ?? "N/A"}</h3>
                <p className="text-gray-500 text-sm">Performance Rating</p>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-gray-800 pt-8">
            <h3 className="text-gray-300 text-sm font-semibold uppercase tracking-wider mb-6">
              Account Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-cyan-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-300">Email</p>
                  <p className="text-sm text-gray-500">{currUser?.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-green-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-300">Phone</p>
                  <p className="text-sm text-gray-500">{currUser?.phone || "Not provided"}</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Profile;
