import { useLocation, useNavigate } from "react-router-dom";

function ResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    navigate("/");
    return null;
  }

  const score = Math.round(state.score || 0);
  const PASS_SCORE = 50;
  const canProceed = score >= PASS_SCORE;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] px-4">
      <div className="w-full max-w-[900px] bg-[#0a0a0a] border border-gray-800 rounded-2xl p-8 shadow-[0_0_40px_rgba(0,0,0,0.6)]">

        {/* Header */}
        <h2 className="text-white text-2xl font-bold text-center mb-2">
          Resume Screening Result
        </h2>
        <p className="text-gray-400 text-center mb-8">
          AI-based CV–JD matching analysis
        </p>

        {/* Score */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <svg width="160" height="160">
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="#1f2937"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke={canProceed ? "#22c55e" : "#ef4444"}
                strokeWidth="12"
                fill="none"
                strokeDasharray="440"
                strokeDashoffset={440 - (440 * score) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-white text-3xl font-bold">
              {score}%
            </div>
          </div>
          <p className="text-gray-400 mt-2">Overall Match Score</p>
        </div>

        {/* Feedback */}
        <div
          className={`text-center p-4 rounded-xl border mb-8 ${
            canProceed
              ? "bg-green-900/20 border-green-500/30 text-green-400"
              : "bg-red-900/20 border-red-500/30 text-red-400"
          }`}
        >
          {state.feedback}
        </div>

        {/* Skills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          {/* Matched */}
          <div className="bg-[#0d0d0d] border border-gray-800 rounded-xl p-4">
            <h3 className="text-green-400 font-semibold mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
              Matched Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {state.matched_skills?.length ? (
                state.matched_skills.map((s) => (
                  <span
                    key={s}
                    className="bg-green-900/30 text-green-300 px-3 py-1 rounded text-sm border border-green-500/20"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <p className="text-gray-500">No matched skills</p>
              )}
            </div>
          </div>

          {/* Missing */}
          <div className="bg-[#0d0d0d] border border-gray-800 rounded-xl p-4">
            <h3 className="text-red-400 font-semibold mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              Missing Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {state.missing_skills?.length ? (
                state.missing_skills.map((s) => (
                  <span
                    key={s}
                    className="bg-red-900/30 text-red-300 px-3 py-1 rounded text-sm border border-red-500/20"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <p className="text-green-400">No missing skills 🎉</p>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="w-full md:w-auto px-6 py-3 rounded-xl font-bold text-gray-300 transition-all hover:bg-gray-800 bg-gray-800 border border-gray-700"
          >
            ← Back
          </button>

          {canProceed ? (
            <button
              onClick={() => navigate("/quiz")}
              className="w-full md:w-auto px-6 py-3 rounded-xl font-bold text-white transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(34,211,238,0.4)] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"
            >
              Proceed to Interview →
            </button>
          ) : (
            <p className="text-red-400 text-sm font-medium">
              Score below {PASS_SCORE}%. You cannot proceed to the next round.
            </p>
          )}
        </div>

      </div>
    </div>
  );
}

export default ResultPage;
