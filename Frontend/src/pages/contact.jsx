const Contact = () => {
  return (
    <div className="screen-minus-nav bg-gray-950 px-4 py-14 text-white sm:px-6 sm:py-20">
      <div className="mx-auto mb-10 max-w-xl text-center sm:mb-12">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Contact <span className="text-green-400">Us</span>
        </h1>
        <p className="mt-4 text-gray-400">
          Have questions or feedback? We'd love to hear from you.
        </p>
      </div>

      <div className="mx-auto max-w-xl rounded-xl border border-gray-700 bg-black p-6 shadow-[0_0_30px_rgba(34,197,94,0.3)] sm:p-8">
        <form className="space-y-5">
          <input
            type="text"
            placeholder="Your Name"
            className="w-full rounded border border-gray-700 bg-gray-900 px-4 py-3 text-white placeholder:text-gray-600 focus:border-green-500 focus:outline-none sm:py-2.5"
          />

          <input
            type="email"
            inputMode="email"
            placeholder="Email Address"
            className="w-full rounded border border-gray-700 bg-gray-900 px-4 py-3 text-white placeholder:text-gray-600 focus:border-green-500 focus:outline-none sm:py-2.5"
          />

          <textarea
            rows="4"
            placeholder="Your Message"
            className="w-full rounded border border-gray-700 bg-gray-900 px-4 py-3 text-white placeholder:text-gray-600 focus:border-green-500 focus:outline-none sm:py-2.5"
          />

          <button
            type="submit"
            className="w-full rounded bg-green-600 py-3 font-medium shadow-[0_0_20px_rgba(34,197,94,0.7)] transition hover:bg-green-700 active:scale-[0.99] sm:py-2.5"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
