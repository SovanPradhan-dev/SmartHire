import { useEffect, useState } from "react";
import axios from "axios";

const Leaderboard = () => {
  const [data, setData] = useState([]);
  const url = import.meta.env.VITE_BACKEND_URL;
  useEffect(() => {
    axios
      .get(`${url}/api/leaderboard`)
      .then((res) => setData(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="flex min-h-full items-start justify-center bg-[#050505] px-3 pb-10 pt-6 text-white sm:px-4 sm:pt-12">
      {/* Card */}
      <div className="w-full max-w-2xl rounded-2xl border border-cyan-500/20 bg-[#0d0d0d]/80 p-4 shadow-[0_0_40px_rgba(0,255,255,0.1)] backdrop-blur-xl sm:p-6">
        {/* Title */}
        <h2 className="mb-6 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-center text-2xl font-bold text-transparent drop-shadow-[0_0_10px_rgba(0,255,255,0.6)] sm:mb-8 sm:text-3xl">
          Leaderboard
        </h2>

        {data.length === 0 ? (
          <p className="py-8 text-center text-gray-500">No scores yet</p>
        ) : (
          <div className="-mx-1 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[420px] border-separate border-spacing-y-2">
              {/* Head */}
              <thead>
                <tr className="text-xs uppercase tracking-wider text-gray-400 sm:text-sm">
                  <th className="px-2 text-left sm:px-3">#</th>
                  <th className="px-2 text-left sm:px-3">User</th>
                  <th className="px-2 text-right sm:px-3">Assessment</th>
                  <th className="px-2 text-right sm:px-3">Interview</th>
                </tr>
              </thead>

              {/* Body */}
              <tbody>
                {data.map((item, index) => (
                  <tr
                    key={item._id}
                    className="rounded-lg border border-cyan-500/10 bg-[#111]/70 transition-all duration-300 hover:scale-[1.02] hover:border-cyan-400/40 hover:shadow-[0_0_15px_rgba(0,255,255,0.3)]"
                  >
                    <td className="px-2 py-3 font-semibold text-cyan-400 sm:px-3">
                      {index + 1}
                    </td>

                    <td className="max-w-[140px] truncate px-2 py-3 sm:max-w-none sm:px-3">
                      {item.userId.username}
                    </td>

                    <td className="px-2 py-3 text-right font-semibold text-purple-400 sm:px-3">
                      {item.score}
                    </td>

                    <td className="px-2 py-3 text-right font-semibold text-pink-400 sm:px-3">
                      {item.score_inter}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
