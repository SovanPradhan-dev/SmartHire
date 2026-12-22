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
    <div className="min-h-full bg-[#050505] px-3 py-6 sm:px-4 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-gray-800 bg-[#0a0a0a] p-5 shadow-[0_0_40px_rgba(0,0,0,0.6)] sm:p-8">
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:gap-8">
            <div className="flex w-full min-w-0 items-center gap-3 md:w-auto md:flex-1">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-green-500 text-2xl font-bold text-white shadow-[0_0_25px_rgba(34,197,94,0.4)]">
                {userInitials}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-xl font-bold text-white sm:text-2xl">{displayName}</h2>
                <p className="truncate text-sm text-gray-400">B.Tech CSE (Data Science)</p>
              </div>
            </div>

            <div className="flex w-full flex-wrap gap-3 md:w-auto">
              <button
                onClick={() => {}}
                className="flex-1 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-5 py-2.5 font-bold text-white shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all hover:scale-[1.02] md:flex-none md:px-6"
              >
                Edit Profile
              </button>
              <button
                className="flex-1 rounded-xl border border-gray-700 bg-gray-800 px-5 py-2.5 font-bold text-gray-300 transition-all hover:bg-gray-700 md:flex-none md:px-6"
              >
                Change Password
              </button>
            </div>
          </div>

          <div className="mt-8 sm:mt-10">
            <h3 className="mb-6 text-sm font-semibold uppercase tracking-wider text-gray-300">
              Account Statistics
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              <div className="rounded-xl border border-gray-800 bg-[#0d0d0d] p-6 text-center">
                <h3 className="mb-1 text-2xl font-bold text-green-400">{currUser?.interviewsAttended ?? 0}</h3>
                <p className="text-sm text-gray-500">Interviews Attended</p>
              </div>

              <div className="rounded-xl border border-gray-800 bg-[#0d0d0d] p-6 text-center">
                <h3 className="mb-1 text-2xl font-bold text-green-400">{currUser?.quizScore ?? 0}</h3>
                <p className="text-sm text-gray-500">Quiz Score</p>
              </div>

              <div className="rounded-xl border border-gray-800 bg-[#0d0d0d] p-6 text-center sm:col-span-2 lg:col-span-1">
                <h3 className="mb-1 text-2xl font-bold text-purple-400">{currUser?.performanceRating ?? "N/A"}</h3>
                <p className="text-sm text-gray-500">Performance Rating</p>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-gray-800 pt-8 sm:mt-10">
            <h3 className="mb-6 text-sm font-semibold uppercase tracking-wider text-gray-300">
              Account Details
            </h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-800 text-green-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-300">Email</p>
                  <p className="truncate text-sm text-gray-500">{currUser?.email}</p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-800 text-green-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-300">Phone</p>
                  <p className="truncate text-sm text-gray-500">{currUser?.phone || "Not provided"}</p>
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
