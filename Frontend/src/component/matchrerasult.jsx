import { Navigate, useLocation, useNavigate } from "react-router-dom";

const SKILL_LEVELS = [
  {
    range: [80, 100],
    label: "Excellent Match",
    color: "text-green-400",
    badge: "bg-green-900/30 border-green-500/30",
  },
  {
    range: [60, 79],
    label: "Good Match",
    color: "text-green-300",
    badge: "bg-green-900/20 border-green-500/20",
  },
  {
    range: [40, 59],
    label: "Partial Match",
    color: "text-yellow-400",
    badge: "bg-yellow-900/20 border-yellow-500/20",
  },
  {
    range: [0, 39],
    label: "Weak Match",
    color: "text-red-400",
    badge: "bg-red-900/30 border-red-500/30",
  },
];

function getSkillLevel(score) {
  return (
    SKILL_LEVELS.find((s) => score >= s.range[0] && score <= s.range[1]) ||
    SKILL_LEVELS[SKILL_LEVELS.length - 1]
  );
}

function ResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return <Navigate to="/" replace />;
  }

  const score = Math.round(
    state.score || state.match_score || state.matchScore || 0,
  );
  const PASS_SCORE = 50;
  const canProceed = score >= PASS_SCORE;
  const skillLevel = getSkillLevel(score);

  const matchedSkills = state.matched_skills || state.matchedSkills || [];
  const missingSkills = state.missing_skills || state.missingSkills || [];
  const feedback =
    state.feedback ||
    state.suggestion ||
    state.message ||
    "No detailed feedback available.";
  const totalSkills = matchedSkills.length + missingSkills.length;
  const matchPercent =
    totalSkills > 0
      ? Math.round((matchedSkills.length / totalSkills) * 100)
      : 0;

  const breakdown = state.breakdown || {};
  const skillsScore = breakdown.skills || state.skill_match_percent || 0;
  const textScore =
    breakdown.text_similarity || state.similarity_text_score || 0;
  const expScore = breakdown.experience || state.experience_score || 0;
  const resumeLevel = state.resume_level || "junior";
  const jdLevel = state.jd_level || "junior";

  const handleRetry = () => {
    navigate("/interview");
  };

  const handleDownload = () => {
    const report = {
      score,
      skill_match_percent: skillsScore,
      similarity_text_score: textScore,
      experience_score: expScore,
      matched_skills: matchedSkills,
      missing_skills: missingSkills,
      matched_count: matchedSkills.length,
      missing_count: missingSkills.length,
      jd_skill_count:
        state.jd_skill_count || matchedSkills.length + missingSkills.length,
      resume_level: resumeLevel,
      jd_level: jdLevel,
      eligible: canProceed,
      feedback,
      date: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smart-hire-resume-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-full items-center justify-center bg-gray-950 px-3 py-6 sm:px-4 sm:py-8">
      <div className="w-full max-w-[900px] rounded-2xl border border-gray-700 bg-black p-5 shadow-[0_0_60px_rgba(34,197,94,0.2)] sm:p-8 md:p-12">
        {/* Header */}
        <div className="mb-8 text-center sm:mb-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-900/20 px-4 py-2 text-sm font-semibold text-green-400">
            Resume Analysis Complete
          </div>
          <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">
            Resume Screening Result
          </h2>
          <p className="text-base text-gray-400 sm:text-lg">
            AI-based CV–JD matching analysis
          </p>
        </div>

        {/* Score Card */}
        <div className="mb-8 rounded-2xl border border-gray-700 bg-black p-5 shadow-[0_0_30px_rgba(34,197,94,0.15)] sm:mb-10 sm:p-8">
          <div className="mb-6 flex flex-col items-center justify-center">
            <div className="relative">
              <svg
                viewBox="0 0 180 180"
                className="h-40 w-40 sm:h-[180px] sm:w-[180px]"
              >
                <circle
                  cx="90"
                  cy="90"
                  r="75"
                  stroke="#1f2937"
                  strokeWidth="14"
                  fill="none"
                />
                <circle
                  cx="90"
                  cy="90"
                  r="75"
                  stroke={
                    skillLevel.color === "text-green-400"
                      ? "#22c55e"
                      : skillLevel.color === "text-red-400"
                        ? "#ef4444"
                        : "#eab308"
                  }
                  strokeWidth="14"
                  fill="none"
                  strokeDasharray="471"
                  strokeDashoffset={471 - (471 * score) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-3xl font-bold text-white sm:text-4xl">
                    {score}%
                  </span>
                  <span className="mt-1 block text-sm text-gray-500">
                    Match Score
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${skillLevel.badge}`}
              >
                {skillLevel.label}
              </span>
              <span className="text-sm text-gray-500">
                {matchedSkills.length} of {totalSkills} skills matched
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-8 h-3 w-full overflow-hidden rounded-full border border-gray-700 bg-gray-800">
            <div
              className={`h-full transition-all duration-1000 ease-out ${
                skillLevel.color === "text-green-400"
                  ? "bg-gradient-to-r from-green-500 to-emerald-400"
                  : skillLevel.color === "text-red-400"
                    ? "bg-gradient-to-r from-red-500 to-rose-500"
                    : "bg-gradient-to-r from-yellow-400 to-orange-500"
              }`}
              style={{ width: `${matchPercent}%` }}
            />
          </div>
          <p className="mt-2 text-center text-xs text-gray-500">
            Skill Match Rate: {matchPercent}%
          </p>
        </div>

        {/* Score Breakdown */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:mb-10 sm:grid-cols-3 sm:gap-6">
          <div className="rounded-xl border border-gray-700 bg-black p-5 text-center sm:p-6">
            <div className="mb-1 text-2xl font-bold text-green-400">
              {skillsScore}%
            </div>
            <p className="text-xs uppercase tracking-wider text-gray-500">
              Skills Match
            </p>
          </div>
          <div className="rounded-xl border border-gray-700 bg-black p-5 text-center sm:p-6">
            <div className="mb-1 text-2xl font-bold text-purple-400">
              {textScore}%
            </div>
            <p className="text-xs uppercase tracking-wider text-gray-500">
              Text Similarity
            </p>
          </div>
          <div className="rounded-xl border border-gray-700 bg-black p-5 text-center sm:p-6">
            <div className="mb-1 text-2xl font-bold text-yellow-400">
              {expScore}%
            </div>
            <p className="text-xs uppercase tracking-wider text-gray-500">
              Experience Fit
            </p>
          </div>
        </div>

        {/* Experience Levels */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3 sm:mb-10 sm:justify-between">
          <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-gray-800/50 px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20 text-blue-400">
              <span className="text-xs font-bold">
                {resumeLevel.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-400">
                Your Level
              </p>
              <p className="text-sm font-semibold text-white">{resumeLevel}</p>
            </div>
          </div>
          <div className="text-xs uppercase tracking-wider text-gray-500">
            →
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-gray-800/50 px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/20 text-green-400">
              <span className="text-xs font-bold">
                {jdLevel.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-400">
                Role Level
              </p>
              <p className="text-sm font-semibold text-white">{jdLevel}</p>
            </div>
          </div>
        </div>

        {/* Feedback Section */}
        <div
          className={`mb-8 rounded-2xl border p-5 sm:mb-10 sm:p-6 ${
            canProceed
              ? "border-green-500/30 bg-green-900/20"
              : "border-red-500/30 bg-red-900/20"
          }`}
        >
          <div className="flex items-start gap-3 mb-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                canProceed
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : "bg-red-500/20 text-red-400 border border-red-500/30"
              }`}
            >
              {canProceed ? "✅" : "⚠️"}
            </div>
            <h3 className="text-lg font-bold text-white">
              {canProceed ? "Great match!" : "Needs improvement"}
            </h3>
          </div>
          <p className="text-gray-300 leading-relaxed">{feedback}</p>
          {!canProceed && (
            <p className="text-sm text-red-400 mt-3 font-medium">
              Score below {PASS_SCORE}%. Consider improving your resume before
              proceeding.
            </p>
          )}
        </div>

        {/* Skills Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Matched Skills */}
          <div className="bg-black border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-green-400 font-bold text-lg flex items-center gap-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Matched Skills
              </h3>
              <span className="text-xs font-bold bg-green-900/30 text-green-300 px-2 py-1 rounded border border-green-500/20">
                {matchedSkills.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {matchedSkills.length ? (
                matchedSkills.map((s) => (
                  <span
                    key={s}
                    className="bg-green-900/30 text-green-300 px-3 py-2 rounded-lg text-sm border border-green-500/20"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <p className="text-gray-500 italic">No matched skills found.</p>
              )}
            </div>
          </div>

          {/* Missing Skills */}
          <div className="bg-black border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-red-400 font-bold text-lg flex items-center gap-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Skills to Improve
              </h3>
              <span className="text-xs font-bold bg-red-900/30 text-red-300 px-2 py-1 rounded border border-red-500/20">
                {missingSkills.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {missingSkills.length ? (
                missingSkills.map((s) => (
                  <span
                    key={s}
                    className="bg-red-900/30 text-red-300 px-3 py-2 rounded-lg text-sm border border-red-500/20"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <p className="text-green-400 italic">No missing skills 🎉</p>
              )}
            </div>
            {missingSkills.length > 0 && (
              <div className="mt-4 p-3 bg-gray-900/30 rounded-lg border border-gray-800/50">
                <p className="text-xs text-gray-400 mb-2">💡 Suggestion:</p>
                <p className="text-sm text-gray-300">
                  Consider adding these skills to your resume or highlighting
                  related experience.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <button
            onClick={handleRetry}
            className="w-full md:w-auto px-8 py-4 rounded-xl font-bold text-gray-300 transition-all hover:bg-gray-800 bg-gray-800 border border-gray-700 hover:border-gray-600"
          >
            ← Re-analyze Resume
          </button>

          <button
            onClick={handleDownload}
            className="w-full md:w-auto px-8 py-4 rounded-xl font-bold text-white transition-all hover:scale-[1.02] shadow-[0_0_25px_rgba(34,197,94,0.4)] bg-gradient-to-r from-green-500 to-emerald-600"
          >
            📄 Download Report
          </button>

          {canProceed && (
            <button
              onClick={() => navigate("/quiz")}
              className="w-full md:w-auto px-8 py-4 rounded-xl font-bold text-white transition-all hover:scale-[1.02] shadow-[0_0_25px_rgba(34,197,94,0.4)] bg-gradient-to-r from-green-500 to-emerald-600"
            >
              Start Technical Quiz →
            </button>
          )}
        </div>

        {/* Footer Tip */}
        <div className="mt-10 pt-8 border-t border-gray-800 text-center">
          <p className="text-xs text-gray-500">
            SmartHire AI Resume Matcher • Analysis generated on{" "}
            <span className="text-gray-300 font-medium">
              {new Date().toLocaleDateString()}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResultPage;
