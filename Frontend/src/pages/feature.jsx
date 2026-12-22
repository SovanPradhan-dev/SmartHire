const Features = () => {
  return (
    <div className="screen-minus-nav bg-gray-950 px-4 py-14 text-white sm:px-6 sm:py-20">
      <div className="mb-12 text-center sm:mb-16">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Platform <span className="text-green-400">Features</span>
        </h1>
        <p className="mt-4 text-gray-400">
          Everything you need for modern, AI-driven hiring
        </p>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
        {[
          {
            title: "CV–JD Matching",
            desc: "Uses NLP to calculate match score before allowing the quiz.",
          },
          {
            title: "Secure Quiz System",
            desc: "One attempt per user with tab-switch & dev-tools protection.",
          },
          {
            title: "Automated Scoring",
            desc: "Instant evaluation with leaderboard support.",
          },
          {
            title: "Candidate Filtering",
            desc: "Only qualified candidates proceed to next round.",
          },
          {
            title: "Admin Dashboard",
            desc: "Manage questions, users, and results.",
          },
          {
            title: "Modern UI/UX",
            desc: "Dark neon interface for professional experience.",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-xl border border-gray-700 bg-black p-6 transition hover:border-green-500 hover:shadow-[0_0_25px_rgba(34,197,94,0.5)]"
          >
            <h3 className="mb-3 text-xl font-semibold text-green-400">
              {f.title}
            </h3>
            <p className="text-gray-400">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
