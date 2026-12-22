import { useLocation, useNavigate } from "react-router-dom";

const SKILL_LEVELS = [
  { range: [80, 100], label: "Excellent Match", color: "text-green-400", badge: "bg-green-900/30 border-green-500/30" },
  { range: [60, 79], label: "Good Match", color: "text-green-300", badge: "bg-green-900/20 border-green-500/20" },
  { range: [40, 59], label: "Partial Match", color: "text-yellow-400", badge: "bg-yellow-900/20 border-yellow-500/20" },
  { range: [0, 39], label: "Weak Match", color: "text-red-400", badge: "bg-red-900/30 border-red-500/30" },
];

function getSkillLevel(score) {
  return SKILL_LEVELS.find((s) => score >= s.range[0] && score <= s.range[1]) || SKILL_LEVELS[SKILL_LEVELS.length - 1];
}

function ResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    navigate("/");
    return null;
  }

  const score = Math.round(state.score || state.match_score || state.matchScore || 0);
  const PASS_SCORE = 50;
  const canProceed = score >= PASS_SCORE;
  const skillLevel = getSkillLevel(score);

  const matchedSkills = state.matched_skills || state.matchedSkills || [];
  const missingSkills = state.missing_skills || state.missingSkills || [];
  const feedback = state.feedback || state.suggestion || state.message || "No detailed feedback available.";
  const totalSkills = matchedSkills.length + missingSkills.length;
  const matchPercent = totalSkills > 0 ? Math.round((matchedSkills.length / totalSkills) * 100) : 0;

  const breakdown = state.breakdown || {};
  const skillsScore = breakdown.skills || state.skill_match_percent || 0;
  const textScore = breakdown.text_similarity || state.similarity_text_score || 0;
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
      jd_skill_count: state.jd_skill_count || matchedSkills.length + missingSkills.length,
      resume_level: resumeLevel,
      jd_level: jdLevel,
      eligible: canProceed,
      feedback,
      date: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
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
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4 py-8">
      <div className="w-full max-w-[900px] bg-black border border-gray-700 rounded-2xl p-8 md:p-12 shadow-[0_0_60px_rgba(34,197,94,0.2)]">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-900/20 border border-green-500/30 text-green-400 text-sm font-semibold mb-6">
            ✅ Resume Analysis Complete
          </div>
          <h2 className="text-3xl font-bold text-white mb-3">Resume Screening Result</h2>
          <p className="text-gray-400 text-lg">
            AI-based CV–JD matching analysis
          </p>
        </div>

        {/* Score Card */}
        <div className="bg-black border border-gray-700 rounded-2xl p-8 mb-10 shadow-[0_0_30px_rgba(34,197,94,0.15)]">
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="relative">
              <svg width="180" height="180">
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
                  stroke={skillLevel.color === "text-green-400" ? "#22c55e" : skillLevel.color === "text-red-400" ? "#ef4444" : "#eab308"}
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
                  <span className="text-4xl font-bold text-white">{score}%</span>
                  <span className="text-sm text-gray-500 mt-1 block">Match Score</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${skillLevel.badge}`}>
                {skillLevel.label}
              </span>
              <span className="text-gray-500 text-sm">
                {matchedSkills.length} of {totalSkills} skills matched
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden mt-8 border border-gray-700">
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
          <p className="text-xs text-gray-500 text-center mt-2">
            Skill Match Rate: {matchPercent}%
          </p>
        </div>

        {/* Score Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-black border border-gray-700 rounded-xl p-6 text-center">
            <div className="text-2xl font-bold text-green-400 mb-1">{skillsScore}%</div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Skills Match</p>
          </div>
          <div className="bg-black border border-gray-700 rounded-xl p-6 text-center">
            <div className="text-2xl font-bold text-purple-400 mb-1">{textScore}%</div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Text Similarity</p>
          </div>
          <div className="bg-black border border-gray-700 rounded-xl p-6 text-center">
            <div className="text-2xl font-bold text-yellow-400 mb-1">{expScore}%</div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Experience Fit</p>
          </div>
        </div>

        {/* Experience Levels */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
              <span className="text-xs font-bold">{resumeLevel.charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider">Your Level</p>
              <p className="text-sm font-semibold text-white">{resumeLevel}</p>
            </div>
          </div>
          <div className="text-xs text-gray-500 uppercase tracking-wider">→</div>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
              <span className="text-xs font-bold">{jdLevel.charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider">Role Level</p>
              <p className="text-sm font-semibold text-white">{jdLevel}</p>
            </div>
          </div>
        </div>

        {/* Feedback Section */}
        <div
          className={`p-6 rounded-2xl border mb-10 ${
            canProceed
              ? "bg-green-900/20 border-green-500/30"
              : "bg-red-900/20 border-red-500/30"
          }`}
        >
          <div className="flex items-start gap-3 mb-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              canProceed ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30"
            }`}>
              {canProceed ? "✅" : "⚠️"}
            </div>
            <h3 className="text-lg font-bold text-white">
              {canProceed ? "Great match!" : "Needs improvement"}
            </h3>
          </div>
          <p className="text-gray-300 leading-relaxed">
            {feedback}
          </p>
          {!canProceed && (
            <p className="text-sm text-red-400 mt-3 font-medium">
              Score below {PASS_SCORE}%. Consider improving your resume before proceeding.
            </p>
          )}
        </div>

        {/* Skills Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">

          {/* Matched Skills */}
          <div className="bg-black border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-green-400 font-bold text-lg flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                Matched Skills
              </h3>
              <span className="text-xs font-bold bg-green-900/30 text-green-300 px-2 py-1 rounded border border-green-500/20">
                {matchedSkills.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {matchedSkills.length ? (
                matchedSkills.map((s) => (
                  <span key={s} className="bg-green-900/30 text-green-300 px-3 py-2 rounded-lg text-sm border border-green-500/20">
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
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                Skills to Improve
              </h3>
              <span className="text-xs font-bold bg-red-900/30 text-red-300 px-2 py-1 rounded border border-red-500/20">
                {missingSkills.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {missingSkills.length ? (
                missingSkills.map((s) => (
                  <span key={s} className="bg-red-900/30 text-red-300 px-3 py-2 rounded-lg text-sm border border-red-500/20">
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
                  Consider adding these skills to your resume or highlighting related experience.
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
            <span className="text-gray-300 font-medium">{new Date().toLocaleDateString()}</span>
          </p>
        </div>

      </div>
    </div>
  );
}

export default ResultPage;
