import { useNavigate } from "react-router-dom";
import { hasValidSession } from "../services/session";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="screen-minus-nav bg-gray-950 text-white">
      {/* HERO SECTION */}
      <section className="relative flex flex-col items-center justify-center overflow-hidden px-4 py-16 text-center sm:px-6 sm:py-24 md:py-28">
        {/* Neon Glow Background */}
        <div className="pointer-events-none absolute inset-0 flex justify-center">
          <div className="h-[420px] w-[420px] rounded-full bg-green-500/10 blur-[120px] sm:h-[600px] sm:w-[600px]" />
        </div>

        {/* Content */}
        <h1 className="relative mb-5 text-4xl font-bold sm:mb-6 sm:text-5xl md:text-6xl">
          Smart<span className="text-green-400">Hire</span>
        </h1>

        <p className="relative mb-8 max-w-2xl text-base text-gray-300 sm:mb-10 sm:text-lg">
          AI-powered interview platform that screens resumes, evaluates skills,
          and ensures fair technical assessments.
        </p>

        {/* CTA Buttons */}
        <div className="relative flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:gap-6">
          <button
            onClick={() => {
              if (hasValidSession()) {
                navigate("/interview");
              } else {
                navigate("/signin");
              }
            }}
            className="w-full rounded bg-green-600 px-8 py-3 font-semibold shadow-[0_0_25px_rgba(34,197,94,0.8)] transition hover:bg-green-700 active:scale-[0.98] sm:w-auto"
          >
            Get Started
          </button>

          <button
            onClick={() => navigate("/about")}
            className="w-full rounded border border-green-500 px-8 py-3 font-semibold text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.5)] transition hover:bg-green-500/10 active:scale-[0.98] sm:w-auto"
          >
            Learn More
          </button>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-12 sm:gap-8 sm:px-6 sm:py-20 md:grid-cols-3">
        {[
          {
            title: "AI Resume Screening",
            desc: "Matches CV with job description using NLP before assessment.",
          },
          {
            title: "Secure Online Quiz",
            desc: "Timed, single-attempt quiz with anti-cheating protection.",
          },
          {
            title: "Smart Evaluation",
            desc: "Automatic scoring, feedback, and candidate shortlisting.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-gray-700 bg-black p-6 transition hover:border-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]"
          >
            <h3 className="mb-3 text-xl font-semibold text-green-400">
              {item.title}
            </h3>
            <p className="text-gray-400">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-800 py-6 text-center text-sm text-gray-500">
        © 2025 SmartHire · AI Interview Platform
      </footer>
    </div>
  );
};

export default LandingPage;
