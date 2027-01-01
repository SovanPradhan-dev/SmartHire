import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { matchCVJD, generateQuestions } from "../services/api";

function UploadPage() {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const submitHandler = async () => {
    if (!resumeText && !resumeFile) {
      alert("Upload or paste Resume first");
      return;
    }
    if (!jdText && !jdFile) {
      alert("Upload or paste Job Description first");
      return;
    }

    const formData = new FormData();
    formData.append("resume_text", resumeText);
    formData.append("jd_text", jdText);
    if (resumeFile) formData.append("resume", resumeFile);
    if (jdFile) formData.append("jd", jdFile);

    try {
      setLoading(true);
      const res = await matchCVJD(formData);
      // Question generation is optional: its failure must not discard a successful match.
      try {
        await generateQuestions(formData);
      } catch (qErr) {
        console.error("Question generation failed:", qErr);
      }
      navigate("/result", { state: res.data });
    } catch (err) {
      console.error("Error matching CV and JD:", err);
      alert("Error matching CV and JD");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen-minus-nav relative overflow-hidden bg-[#050505] text-white">
      {/* Background Glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-green-500/10 blur-[120px] sm:h-[600px] sm:w-[600px]" />
        <div className="absolute -bottom-40 -right-40 h-[360px] w-[360px] rounded-full bg-purple-500/10 blur-[100px] sm:h-[500px] sm:w-[500px]" />
      </div>

      {/* Quick links */}
      <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-end gap-3 px-4 pt-4 text-sm sm:gap-6 sm:px-6">
        <button
          onClick={() => navigate("/quiz")}
          className="rounded-full border border-gray-800 px-4 py-2 text-gray-300 transition hover:border-green-500/50 hover:text-green-400"
        >
          Take Quiz
        </button>
        <button
          onClick={() => navigate("/voice")}
          className="rounded-full border border-gray-800 px-4 py-2 text-gray-300 transition hover:border-green-500/50 hover:text-green-400"
        >
          Voice Interview
        </button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero Section */}
        <div className="mb-10 text-center sm:mb-16">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:mb-6 sm:text-4xl md:text-5xl">
            AI Resume <span className="text-green-400">Matcher</span>
          </h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg">
            Upload your resume and a job description to get an AI-powered match
            score, skill analysis, and personalized feedback.
          </p>
        </div>

        {/* Upload Cards */}
        <div className="mb-10 grid gap-6 sm:mb-16 sm:gap-8 md:grid-cols-2">
          {/* Resume Card */}
          <div className="rounded-2xl border border-gray-800 bg-[#0a0a0a] p-5 transition-all duration-300 hover:border-green-500/50 hover:shadow-[0_0_30px_rgba(34,197,94,0.15)] sm:rounded-3xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-500/10 text-green-400">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white">Resume</h3>
            </div>

            <textarea
              rows="5"
              placeholder="Paste your resume text here…"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="min-h-[160px] w-full rounded-xl border border-gray-700 bg-black/30 p-4 text-white placeholder:text-gray-600 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500 sm:min-h-[200px]"
            />

            <label className="mt-4 block w-full cursor-pointer rounded-xl border-2 border-dashed border-green-500/30 bg-black/20 py-4 text-center text-green-400 transition-all hover:border-green-400 hover:bg-green-500/10">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                hidden
                onChange={(e) => setResumeFile(e.target.files[0])}
              />
              {resumeFile ? (
                <>
                  <svg
                    className="mx-auto mb-2 h-5 w-5 text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  <span className="text-sm font-medium">
                    ✔ {resumeFile.name}
                  </span>
                </>
              ) : (
                <>
                  <svg
                    className="mx-auto mb-2 h-5 w-5 text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  <span className="text-sm font-medium">
                    Click to upload resume
                  </span>
                </>
              )}
            </label>
          </div>

          {/* Job Description Card */}
          <div className="rounded-2xl border border-gray-800 bg-[#0a0a0a] p-5 transition-all duration-300 hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] sm:rounded-3xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-400">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C18.832 18.477 17.246 18 15 18s-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white">Job Description</h3>
            </div>

            <textarea
              rows="5"
              placeholder="Paste the job description here…"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              className="min-h-[160px] w-full rounded-xl border border-gray-700 bg-black/30 p-4 text-white placeholder:text-gray-600 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-purple-500 sm:min-h-[200px]"
            />

            <label className="mt-4 block w-full cursor-pointer rounded-xl border-2 border-dashed border-purple-500/30 bg-black/20 py-4 text-center text-purple-400 transition-all hover:border-purple-400 hover:bg-purple-500/10">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                hidden
                onChange={(e) => setJdFile(e.target.files[0])}
              />
              {jdFile ? (
                <>
                  <svg
                    className="mx-auto mb-2 h-5 w-5 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  <span className="text-sm font-medium">✔ {jdFile.name}</span>
                </>
              ) : (
                <>
                  <svg
                    className="mx-auto mb-2 h-5 w-5 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  <span className="text-sm font-medium">
                    Click to upload JD
                  </span>
                </>
              )}
            </label>
          </div>
        </div>

        {/* Analyze Button */}
        <div className="mb-10 flex justify-center sm:mb-12">
          <button
            onClick={submitHandler}
            disabled={loading}
            className="w-full max-w-md rounded-2xl bg-gradient-to-r from-green-500 via-emerald-500 to-teal-600 px-8 py-4 font-bold text-white shadow-[0_0_30px_rgba(34,197,94,0.4)] transition-all hover:scale-[1.02] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-12"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="h-5 w-5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 2 5.373 2 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.841V12a4 4 0 008 0v0.841c1.865-2.017 3-4.799 3-7.841z"
                  ></path>
                </svg>
                Analyzing...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                ⚡ Match CV &amp; JD
              </span>
            )}
          </button>
        </div>

        {/* How it works */}
        <div className="rounded-2xl border border-gray-800 bg-[#0a0a0a] p-5 sm:rounded-3xl sm:p-8">
          <h3 className="mb-6 flex items-center gap-2 text-xl font-bold text-white">
            <svg
              className="h-5 w-5 text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            How It Works
          </h3>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10 text-green-400">
                1
              </div>
              <p className="text-sm text-gray-400">
                Upload or paste your resume
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/10 text-purple-400">
                2
              </div>
              <p className="text-sm text-gray-400">Add job description</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
                3
              </div>
              <p className="text-sm text-gray-400">
                Get AI match score &amp; feedback
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadPage;
