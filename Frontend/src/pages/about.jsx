const About = () => {
  return (
    <div className="screen-minus-nav bg-gray-950 px-4 py-14 text-white sm:px-6 sm:py-20">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="mb-6 text-3xl font-bold sm:text-4xl">
          About <span className="text-green-400">SmartHire</span>
        </h1>

        <p className="text-base leading-relaxed text-gray-300 sm:text-lg">
          SmartHire is an AI-powered hiring and assessment platform designed to
          make recruitment fair, efficient, and skill-focused.
          <br />
          <br />
          We eliminate resume bias by matching CVs with job descriptions
          algorithmically and validating skills through secure online tests.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 sm:mt-16 sm:gap-8 md:grid-cols-3">
        {[
          { title: "🎯 Our Mission", text: "Hire based on skills, not shortcuts." },
          { title: "🧠 Our Vision", text: "Fair and transparent hiring for everyone." },
          { title: "⚙️ Our Tech", text: "AI + NLP + Secure Assessment Systems." },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-gray-700 p-6 transition hover:border-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]"
          >
            <h3 className="mb-3 text-xl font-semibold text-green-400">
              {item.title}
            </h3>
            <p className="text-gray-400">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default About;
