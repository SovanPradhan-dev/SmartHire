import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#050505] text-white">

      {/* HERO SECTION */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-24 relative overflow-hidden">

        {/* Neon Glow Background */}
        <div className="absolute inset-0 flex justify-center items-center">
          <div className="w-[600px] h-[600px] bg-cyan-500/10 blur-[120px] rounded-full"></div>
          <div className="w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full absolute right-0 top-0 -translate-y-1/2 translate-x-1/2"></div>
        </div>

        {/* Content */}
        <h1 className="relative text-4xl md:text-6xl font-bold mb-6 tracking-tight">
          Smart<span className="text-cyan-400">Hire</span>
        </h1>

        <p className="relative text-gray-300 max-w-2xl text-lg mb-10 leading-relaxed">
          AI-powered interview platform that screens resumes, evaluates skills,
          and ensures fair technical assessments.
        </p>

        {/* CTA Buttons */}
        <div className="relative flex gap-4">
          <button
            onClick={() => {
              if (localStorage.getItem("token")) {
                navigate("/interview");
              } else {
                navigate("/signin");
              }
            }}
            className="
              px-8 py-3.5 rounded-xl font-bold
              bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500
              hover:scale-[1.02] transition-all
              shadow-[0_0_25px_rgba(34,211,238,0.5)]
            "
          >
            Get Started
          </button>

          <button
            onClick={() => navigate("/about")}
            className="
              px-8 py-3.5 rounded-xl font-bold
              bg-gray-800 border border-gray-700 text-gray-300
              hover:bg-gray-700 hover:text-white
              transition-all
            "
          >
            Learn More
          </button>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-6">

        {[
          {
            title: "AI Resume Screening",
            desc: "Matches CV with job description using NLP before assessment."
          },
          {
            title: "Secure Online Quiz",
            desc: "Timed, single-attempt quiz with anti-cheating protection."
          },
          {
            title: "Smart Evaluation",
            desc: "Automatic scoring, feedback, and candidate shortlisting."
          }
        ].map((item) => (
          <div
            key={item.title}
            className="
              bg-[#0a0a0a] border border-gray-800 rounded-2xl p-6
              hover:border-cyan-500/50
              hover:shadow-[0_0_20px_rgba(34,211,238,0.1)]
              transition-all
            "
          >
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-4">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-3">
              {item.title}
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-800 py-8 text-center text-gray-500 bg-[#050505]">
        © 2025 SmartHire · AI Interview Platform
      </footer>
    </div>
  );
};

export default LandingPage;
