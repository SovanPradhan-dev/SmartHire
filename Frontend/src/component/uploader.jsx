import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { matchCVJD } from "../services/api";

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
      navigate("/result", { state: res.data });
    } catch (err) {
      alert("Error matching CV and JD");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white relative overflow-hidden">

      {/* Background Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="w-[600px] h-[600px] bg-green-500/10 blur-[120px] rounded-full -top-1/2 -left-1/2" />
        <div className="w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full -bottom-1/2 -right-1/2" />
      </div>

      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-2">
            <span className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center text-white font-bold shadow-[0_0_20px_rgba(34,197,94,0.4)]">
              📄
            </span>
            <h1 className="text-3xl font-bold tracking-tight">
              Smart<span className="text-green-400">Hire</span>
            </h1>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                navigate("/quiz");
              }}
              className="text-gray-300 hover:text-green-400 transition-colors"
            >
              Take Quiz
            </a>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                navigate("/voice");
              }}
              className="text-gray-300 hover:text-green-400 transition-colors"
            >
              Voice Interview
            </a>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 py-12 relative z-10">

        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
            AI Resume <span className="text-green-400">Matcher</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Upload your resume and a job description to get an AI-powered match
            score, skill analysis, and personalized feedback.
          </p>
        </div>

        {/* Upload Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">

          {/* Resume Card */}
          <div className="bg-[#0a0a0a] border border-gray-800 rounded-3xl p-8 hover:border-green-500/50 hover:shadow-[0_0_30px_rgba(34,197,94,0.15)] transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              </div>
              <h3 className="text-xl font-bold text-white">Resume</h3>
            </div>

            <textarea
              rows="5"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="w-full min-h-[200px] bg-black/30 text-white border border-gray-700 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
            />

            <label className="mt-4 block cursor-pointer w-full text-center py-4 rounded-xl border-2 border-dashed border-green-500/30 bg-black/20 text-green-400 hover:bg-green-500/10 hover:border-green-400 transition-all">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                hidden
                onChange={(e) => setResumeFile(e.target.files[0])}
              />
              {resumeFile ? (
                <>
                  <svg className="w-5 h-5 mx-auto mb-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  <span className="text-sm font-medium">✔ {resumeFile.name}</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mx-auto mb-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  <span className="text-sm font-medium">Click to upload resume</span>
                </>
              )}
            </label>
          </div>

          {/* Job Description Card */}
          <div className="bg-[#0a0a0a] border border-gray-800 rounded-3xl p-8 hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C18.832 18.477 17.246 18 15 18s-3.332.477-4.5 1.253" /></svg>
              </div>
              <h3 className="text-xl font-bold text-white">Job Description</h3>
            </div>

            <textarea
              rows="5"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              className="w-full min-h-[200px] bg-black/30 text-white border border-gray-700 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />

            <label className="mt-4 block cursor-pointer w-full text-center py-4 rounded-xl border-2 border-dashed border-purple-500/30 bg-black/20 text-purple-400 hover:bg-purple-500/10 hover:border-purple-400 transition-all">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                hidden
                onChange={(e) => setJdFile(e.target.files[0])}
              />
              {jdFile ? (
                <>
                  <svg className="w-5 h-5 mx-auto mb-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  <span className="text-sm font-medium">✔ {jdFile.name}</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mx-auto mb-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  <span className="text-sm font-medium">Click to upload JD</span>
                </>
              )}
            </label>
          </div>
        </div>

        {/* Analyze Button */}
        <div className="flex justify-center mb-12">
          <button
            onClick={submitHandler}
            disabled={loading}
            className="px-12 py-4 rounded-2xl font-bold text-white transition-all hover:scale-[1.02] shadow-[0_0_30px_rgba(34,197,94,0.4)] bg-gradient-to-r from-green-500 via-emerald-500 to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 2 5.373 2 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.841V12a4 4 0 008 0v0.841c1.865-2.017 3-4.799 3-7.841z"></path></svg>
                Analyzing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                ⚡ Match CV &amp; JD
              </span>
            )}
          </button>
        </div>

        {/* How it works */}
        <div className="bg-[#0a0a0a] border border-gray-800 rounded-3xl p-8">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            How It Works
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-400 mx-auto mb-3">1</div>
              <p className="text-sm text-gray-400">Upload or paste your resume</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 mx-auto mb-3">2</div>
              <p className="text-sm text-gray-400">Add job description</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 mx-auto mb-3">3</div>
              <p className="text-sm text-gray-400">Get AI match score &amp; feedback</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default UploadPage;
