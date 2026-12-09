import React, { useEffect, useRef, useState, useCallback } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

const MAX_TIME_PER_QUESTION = 60; // seconds
const TOPICS = [
  "All topics",
  "JavaScript",
  "React",
  "Node.js",
  "Databases",
  "Web Security",
];
const DIFFICULTIES = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const DIFFICULTY_LABELS = { easy: "Easy", medium: "Medium", hard: "Hard" };
const DIFFICULTY_COLORS = {
  easy: "text-emerald-400 border-emerald-500/30",
  medium: "text-amber-400 border-amber-500/30",
  hard: "text-rose-400 border-rose-500/30",
};

/* ------------------------------------------------------------------ */
/*  ERROR BOUNDARY – prevents silent blank pages                      */
/* ------------------------------------------------------------------ */
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null, info: null };
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ info: errorInfo });
    console.error("VoiceInterview error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6">
          <div className="max-w-lg w-full p-8 rounded-xl bg-black border border-rose-500/30 text-center">
            <h2 className="text-xl font-bold text-rose-400 mb-2">Something went wrong</h2>
            <p className="text-gray-400 mb-4 text-sm">
              {this.state.error?.message || "Unknown error"}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-6 py-2 rounded bg-green-600 text-white font-bold hover:bg-green-700 transition-all"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function VoiceInterview() {
  /* ------------------------------------------------------------------ */
  /*  PHASES: config -> loading -> active -> feedback -> results        */
  /* ------------------------------------------------------------------ */
  const [phase, setPhase] = useState("config"); // config | loading | active | feedback | results
  const [config, setConfig] = useState({
    topic: "All topics",
    difficulty: "easy",
    questionCount: 5,
  });

  /* ------------------------------------------------------------------ */
  /*  INTERVIEW STATE                                                   */
  /* ------------------------------------------------------------------ */
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [answers, setAnswers] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [timeLeft, setTimeLeft] = useState(MAX_TIME_PER_QUESTION);
  const [currentScore, setCurrentScore] = useState(null);
  const [currentFeedback, setCurrentFeedback] = useState(null);
  const [totalScore, setTotalScore] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);

  /* ------------------------------------------------------------------ */
  /*  REFS                                                              */
  /* ------------------------------------------------------------------ */
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const utteranceRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const animationRef = useRef(null);
  const timerRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const questionsLoadedRef = useRef(false);

  /* ------------------------------------------------------------------ */
  /*  SPEECH RECOGNITION SETUP                                          */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalText += transcript;
        } else {
          interimText += transcript;
        }
      }

      setTranscript((prev) => {
        const combined = (prev + " " + finalText + interimText).trim();
        return combined;
      });

      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        if (!isSpeaking && transcript.trim().length > 0) {
          handleSubmitAnswer();
        }
      }, 3000);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError("Microphone access was denied. Please allow microphone access and retry.");
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      if (isListening && !isSpeaking) {
        recognitionRef.current?.start();
      }
    };

    recognitionRef.current = recognition;
  }, [isSpeaking, transcript]);

  /* ------------------------------------------------------------------ */
  /*  TEXT-TO-SPEECH                                                    */
  /* ------------------------------------------------------------------ */
  const speak = useCallback((text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utteranceRef.current = utterance;

      utterance.onstart = () => {
        setIsSpeaking(true);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        resolve();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }, []);

  /* ------------------------------------------------------------------ */
  /*  AUDIO VISUALIZER (Web Audio API)                                  */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let draw;
    const renderFrame = () => {
      if (!analyserRef.current) return;
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = dataArrayRef.current;
      analyserRef.current.getByteFrequencyData(dataArray);

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const barWidth = (width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2;
        const r = 100 + (i * (255 / bufferLength));
        const g = 255 - i;
        const b = 100;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, height - barHeight / 2, barWidth, barHeight / 2);
        x += barWidth + 2;
      }

      animationRef.current = requestAnimationFrame(renderFrame);
    };

    draw = renderFrame;
    animationRef.current = requestAnimationFrame(draw);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const initAudioVisualizer = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      const microphone = audioCtx.createMediaStreamSource(stream);
      microphone.connect(analyser);

      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;
      dataArrayRef.current = dataArray;
    } catch (err) {
      console.warn("Audio visualizer unavailable:", err.message);
    }
  };

  const stopAudioVisualizer = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    dataArrayRef.current = null;
  };

  /* ------------------------------------------------------------------ */
  /*  WEBCAM                                                            */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraReady(true);
      } catch (err) {
        console.warn("Camera unavailable:", err.message);
        setCameraReady(false);
      }
    };

    startCamera();

    return () => {
      const stream = videoRef.current?.srcObject;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        if (videoRef.current) videoRef.current.srcObject = null;
      }
    };
  }, []);

  /* ------------------------------------------------------------------ */
  /*  TIMER                                                             */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (!isListening || isSpeaking) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          handleSubmitAnswer();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isListening, isSpeaking]);

  /* ------------------------------------------------------------------ */
  /*  FETCH QUESTIONS                                                   */
  /* ------------------------------------------------------------------ */
  const loadQuestions = async () => {
    setPhase("loading");
    setError(null);

    try {
      const res = await axios.get(`${API_BASE}/inter/getques`);
      let all = res.data || [];

      // Filter by topic / difficulty (client-side; endpoint returns random sample)
      if (config.topic !== "All topics") {
        all = all.filter((q) => q.topic === config.topic);
      }
      if (config.difficulty && config.difficulty !== "easy") {
        all = all.filter((q) => q.difficulty === config.difficulty);
      }

      // Fallback: if filter leaves too few, relax the filters
      if (all.length < config.questionCount) {
        all = res.data || [];
        if (config.topic !== "All topics") {
          all = all.filter((q) => q.topic === config.topic);
        }
      }
      if (all.length < config.questionCount) {
        all = res.data || [];
      }

      const selected = all
        .sort(() => 0.5 - Math.random())
        .slice(0, config.questionCount);

      if (selected.length === 0) {
        setError("No questions available for the selected criteria.");
        setPhase("config");
        return;
      }

      setQuestions(selected);
      questionsLoadedRef.current = true;
      setPhase("active");
    } catch (err) {
      setError("Failed to load interview questions. Is the backend running?");
      setPhase("config");
    }
  };

  /* ------------------------------------------------------------------ */
  /*  RECORDING CONTROLS                                                */
  /* ------------------------------------------------------------------ */
  const startListening = () => {
    setTranscript("");
    setTimeLeft(MAX_TIME_PER_QUESTION);
    setCurrentScore(null);
    setCurrentFeedback(null);
    setIsListening(true);
    try {
      recognitionRef.current?.start();
    } catch (err) {
      console.warn("Recognition start failed:", err);
    }
  };

  const stopListening = () => {
    setIsListening(false);
    try {
      recognitionRef.current?.stop();
    } catch {}
    clearTimeout(silenceTimerRef.current);
    clearInterval(timerRef.current);
  };

  const pauseResume = () => {
    if (isListening) stopListening();
    else startListening();
  };

  /* ------------------------------------------------------------------ */
  /*  SUBMIT / SKIP                                                     */
  /* ------------------------------------------------------------------ */
  const handleSubmitAnswer = async () => {
    stopListening();

    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    const answerText = transcript.trim() || "No answer given";

    try {
      const res = await axios.post(`${API_BASE}/inter/evaluate`, {
        questionId: currentQ._id,
        answer: answerText,
      });

      const result = res.data.data || {};
      const score = result.score || 0;
      const feedback = result.feedback || "No feedback";

      setCurrentScore(score);
      setCurrentFeedback(feedback);

      const newAnswers = [
        ...answers,
        {
          question: currentQ.question,
          answer: answerText,
          score,
          feedback,
          keywords: result.matchedKeywords || [],
          correctAnswer: result.correctAnswer || "",
        },
      ];
      setAnswers(newAnswers);
      setTotalScore((prev) => prev + score);

      setPhase("feedback");
    } catch (err) {
      setError("Failed to evaluate your answer.");
      setPhase("config");
    }
  };

  const handleSkip = () => {
    stopListening();

    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    const newAnswers = [
      ...answers,
      {
        question: currentQ.question,
        answer: "Skipped",
        score: 0,
        feedback: "Skipped",
        keywords: [],
        correctAnswer: currentQ.answer || "",
      },
    ];
    setAnswers(newAnswers);
    setPhase("feedback");
  };

  const goToNextQuestion = () => {
    if (currentIndex >= questions.length - 1) {
      setPhase("results");
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setPhase("active");
  };

  const startInterview = async () => {
    await initAudioVisualizer();
    await loadQuestions();
  };

  const restartInterview = () => {
    stopListening();
    stopAudioVisualizer();
    setPhase("config");
    setQuestions([]);
    setCurrentIndex(0);
    setTranscript("");
    setAnswers([]);
    setIsListening(false);
    setTimeLeft(MAX_TIME_PER_QUESTION);
    setCurrentScore(null);
    setCurrentFeedback(null);
    setTotalScore(0);
    setIsSpeaking(false);
    setError(null);
    questionsLoadedRef.current = false;
  };

  /* ------------------------------------------------------------------ */
  /*  AUTO-ADVANCE ON PHASE CHANGE                                      */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (phase === "active" && questionsLoadedRef.current && questions.length > 0) {
      const currentQ = questions[currentIndex];
      if (!currentQ) return;

      const run = async () => {
        await speak(currentQ.question);
        startListening();
      };
      run();
    }
  }, [phase, currentIndex, questions, speak, questionsLoadedRef.current]);

  /* ------------------------------------------------------------------ */
  /*  CLEANUP                                                           */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    return () => {
      stopListening();
      stopAudioVisualizer();
      if (utteranceRef.current) {
        window.speechSynthesis?.cancel();
      }
    };
  }, []);

  /* ------------------------------------------------------------------ */
  /*  SUBMIT FINAL SCORE WHEN RESULTS PHASE IS REACHED                  */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (phase !== "results") return;
    const token = localStorage.getItem("token");
    const submitScore = async () => {
      try {
        await axios.patch(
          `${API_BASE}/inter/submit`,
          { score: totalScore },
          {
            headers: { Authorization: `Bearer ${token || ""}` },
          }
        );
      } catch (err) {
        console.error("Failed to submit score:", err);
      }
    };
    submitScore();
  }, [phase, totalScore]);

  /* ------------------------------------------------------------------ */
  /*  HELPERS                                                           */
  /* ------------------------------------------------------------------ */
  const currentQuestion = questions[currentIndex];
  const progress = questions.length
    ? Math.round(((currentIndex + 1) / questions.length) * 100)
    : 0;
  const averageScore =
    answers.length > 0
      ? Math.round((totalScore / answers.length) * 10) / 10
      : 0;
  const difficultyClass = DIFFICULTY_COLORS[config.difficulty] || DIFFICULTY_COLORS.easy;

  /* ================================================================== */
  /*  RENDER                                                            */
  /* ================================================================== */

  /* ---------- CONFIG SCREEN ---------- */
  if (phase === "config") {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
        <div className="max-w-2xl w-full p-8 rounded-xl bg-black border border-gray-700 shadow-[0_0_25px_rgba(34,197,94,0.15)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400">
              🎤
            </div>
            <h1 className="text-3xl font-bold text-green-400">
              AI Voice Interview
            </h1>
          </div>

          <p className="text-gray-400 mb-8 text-center">
            Configure your voice interview. Speak your answers naturally —
            I&apos;ll listen, evaluate, and score every response.
          </p>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                Topic
              </label>
              <div className="flex gap-2">
                {TOPICS.map((topic) => (
                  <button
                    key={topic}
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, topic }))
                    }
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      config.topic === topic
                        ? "bg-green-500/20 border border-green-500 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.4)]"
                        : "bg-black border border-gray-700 text-gray-400 hover:border-green-500"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                Difficulty
              </label>
              <div className="flex gap-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.value}
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, difficulty: d.value }))
                    }
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      config.difficulty === d.value
                        ? "bg-green-500/20 border border-green-500 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.4)]"
                        : "bg-black border border-gray-700 text-gray-400 hover:border-green-500"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                Number of Questions
              </label>
              <div className="flex gap-2">
                {[3, 5, 7, 10].map((count) => (
                  <button
                    key={count}
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, questionCount: count }))
                    }
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      config.questionCount === count
                        ? "bg-green-500/20 border border-green-500 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.4)]"
                        : "bg-black border border-gray-700 text-gray-400 hover:border-green-500"
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={startInterview}
                disabled={error !== null}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all transform ${
                  error !== null
                    ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                    : "bg-green-600 text-white shadow-[0_0_25px_rgba(34,197,94,0.5)] hover:bg-green-700 hover:scale-[1.02]"
                }`}
              >
                {error !== null ? "Fix configuration" : "🚀 Start Voice Interview"}
              </button>
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- LOADING SCREEN ---------- */
  if (phase === "loading") {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          <h2 className="text-xl font-semibold text-green-400">Preparing your interview</h2>
          <p className="text-gray-400 text-sm">
            Fetching questions &nbsp;|&nbsp; Setting up voice recognition &nbsp;|&nbsp; Checking microphone
          </p>
        </div>
      </div>
    );
  }

  /* ---------- ACTIVE INTERVIEW ---------- */
  if (phase === "active") {
    return (
      <div className="min-h-screen bg-gray-950 text-white p-4">
        <div className="max-w-4xl w-full mx-auto h-[calc(100vh-2rem)] flex flex-col gap-4">
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 font-bold">
                Q
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Voice Interview</h2>
                <p className="text-xs text-gray-400">
                  {currentIndex + 1} of {questions.length} &bull; {config.difficulty}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${difficultyClass}`}>
                {DIFFICULTY_LABELS[config.difficulty]}
              </span>
              <button
                onClick={pauseResume}
                className="p-2 rounded-lg bg-black border border-gray-700 text-gray-300 hover:text-green-400 hover:border-green-500 transition-all"
                title={isListening ? "Pause recording" : "Resume recording"}
              >
                {isListening ? "⏸" : "▶"}
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
            <div
              className="h-full bg-green-500 transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Main content */}
          <div className="flex-1 flex flex-col lg:flex-row gap-4">
            {/* Left: Webcam + Audio visualizer */}
            <div className="lg:w-1/3 flex flex-col gap-4">
              <div className="flex-1 rounded-xl bg-black border border-gray-700 p-4 shadow-[0_0_20px_rgba(34,197,94,0.1)] relative overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover rounded-xl"
                />
                {!cameraReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-xl">
                    <span className="text-gray-500 text-sm">Camera not available</span>
                  </div>
                )}
                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                  <span className="text-xs text-green-400 font-mono bg-black/60 px-2 py-1 rounded">
                    🎥 Webcam
                  </span>
                  <span
                    className={`text-xs font-mono px-2 py-1 rounded bg-black/60 ${
                      isListening ? "text-emerald-400 animate-pulse" : "text-gray-500"
                    }`}
                  >
                    🎙 {isListening ? "LIVE" : "IDLE"}
                  </span>
                </div>
              </div>

              <div className="h-24 rounded-xl bg-black border border-gray-700 p-4 flex items-center justify-center">
                <canvas ref={canvasRef} className="w-full h-full" />
              </div>
            </div>

            {/* Right: Question + Transcript + Controls */}
            <div className="flex-1 flex flex-col gap-4">
              {/* Question card */}
              <div className="flex-1 rounded-xl bg-black border border-gray-700 p-6 shadow-[0_0_25px_rgba(34,197,94,0.15)] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20">
                  <span className="text-6xl font-bold">💬</span>
                </div>

                <div className="flex items-start gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-xs font-bold shadow-[0_0_15px_rgba(34,197,94,0.6)]">
                    {currentIndex + 1}
                  </div>
                  <h3 className="text-lg font-semibold text-green-400">Question</h3>
                </div>

                <p className="text-2xl font-medium text-white leading-relaxed mb-6 italic">
                  {currentQuestion?.question || "Loading question..."}
                </p>

                <div className="mt-4 pt-4 border-t border-gray-800/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 uppercase tracking-wider">Time left</span>
                    <span className={`text-lg font-mono font-bold ${
                      timeLeft <= 10 ? "text-rose-400 animate-pulse" : "text-green-400"
                    }`}>
                      {timeLeft}s
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${
                      isListening ? "text-emerald-400" : "text-gray-500"
                    }`}>
                      {isListening ? "🎤 Listening..." : "⏸ Paused"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Transcript */}
              <div className="rounded-xl bg-black border border-gray-700 p-4 shadow-[0_0_20px_rgba(34,197,94,0.1)]">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-green-400 uppercase tracking-wider">Your answer (live)</h4>
                  <span className="text-xs text-gray-500">
                    {transcript.length} chars
                  </span>
                </div>
                <div className="rounded-xl bg-black/40 p-3 border border-gray-800 min-h-[100px] text-gray-300 leading-relaxed">
                  {transcript || (isListening ? "🎙 Speak now..." : "Press resume to start recording")}
                </div>
              </div>

              {/* Controls */}
              <div className="flex gap-3">
                <button
                  onClick={handleSubmitAnswer}
                  disabled={!isListening}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-4 rounded-xl font-bold shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:scale-[1.02] transition-all disabled:opacity-50"
                >
                  {isListening ? "✓ Submit Answer" : "Resume to submit"}
                </button>
                <button
                  onClick={handleSkip}
                  className="px-6 py-4 rounded-xl border border-gray-700 text-gray-400 font-semibold hover:border-rose-500 hover:text-rose-400 transition-all"
                >
                  ⏭ Skip
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- FEEDBACK SCREEN ---------- */
  if (phase === "feedback") {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6">
        <div className="max-w-xl w-full p-8 rounded-xl bg-black border border-gray-700 shadow-[0_0_25px_rgba(34,197,94,0.15)] text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
            currentScore >= 8
              ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.4)]"
              : currentScore >= 5
              ? "bg-amber-500/20 border border-amber-500/30 text-amber-400"
              : "bg-rose-500/20 border border-rose-500/30 text-rose-400"
          }`}>
            {currentScore >= 8 ? "🎯" : currentScore >= 5 ? "👍" : "💡"}
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">
            {currentScore >= 8 ? "Excellent!" : currentScore >= 5 ? "Good job!" : "Keep practicing"}
          </h2>

          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="text-4xl font-bold text-white">{currentScore}</span>
            <span className="text-lg text-gray-400">/ 10</span>
          </div>

          <div className="mb-8 p-4 rounded-xl bg-gray-950 border border-gray-800 text-left">
            <p className="text-sm font-semibold text-green-400 mb-2 uppercase tracking-wider">Feedback</p>
            <p className="text-gray-300">{currentFeedback}</p>
          </div>

          <button
            onClick={goToNextQuestion}
            className="w-full py-4 rounded-xl bg-green-600 text-white font-bold shadow-[0_0_25px_rgba(34,197,94,0.4)] hover:bg-green-700 hover:scale-[1.02] transition-all"
          >
            {currentIndex >= questions.length - 1 ? "🏁 Finish Interview" : "➡ Next Question"}
          </button>
        </div>
      </div>
    );
  }

  /* ---------- RESULTS SCREEN ---------- */
  if (phase === "results") {
    const token = localStorage.getItem("token");

    useEffect(() => {
      const submitScore = async () => {
        try {
          await axios.patch(
            `${API_BASE}/inter/submit`,
            { score: totalScore },
            {
              headers: { Authorization: `Bearer ${token || ""}` },
            }
          );
        } catch (err) {
          console.error("Failed to submit score:", err);
        }
      };
      submitScore();
    }, [totalScore, token]);

    const grade =
      totalScore >= questions.length * 8
        ? "A+"
        : totalScore >= questions.length * 6.5
        ? "A"
        : totalScore >= questions.length * 5
        ? "B"
        : totalScore >= questions.length * 3.5
        ? "C"
        : "D";

    return (
      <div className="min-h-screen bg-gray-950 text-white p-6">
        <div className="max-w-4xl w-full mx-auto">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">Interview Complete 🏁</h1>
              <p className="text-gray-400">Your voice interview results</p>
            </div>
            <div className={`px-4 py-2 rounded-xl font-bold text-xl border ${
              totalScore >= questions.length * 6.5
                ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                : "bg-rose-500/20 border-rose-500/30 text-rose-400"
            }`}>
              Grade: {grade}
            </div>
          </div>

          {/* Score cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="rounded-xl bg-black border border-gray-700 p-6">
              <p className="text-sm text-gray-400 uppercase tracking-wider mb-2">Total Score</p>
              <p className="text-3xl font-bold text-white">{totalScore}</p>
              <p className="text-xs text-green-400 mt-2">out of {questions.length * 10}</p>
            </div>
            <div className="rounded-xl bg-black border border-gray-700 p-6">
              <p className="text-sm text-gray-400 uppercase tracking-wider mb-2">Average</p>
              <p className="text-3xl font-bold text-white">{averageScore}</p>
              <p className="text-xs text-green-400 mt-2">per question</p>
            </div>
            <div className="rounded-xl bg-black border border-gray-700 p-6">
              <p className="text-sm text-gray-400 uppercase tracking-wider mb-2">Questions</p>
              <p className="text-3xl font-bold text-white">{answers.length}</p>
              <p className="text-xs text-amber-400 mt-2">answered</p>
            </div>
          </div>

          {/* Breakdown */}
          <div className="rounded-xl bg-black border border-gray-700 p-6 shadow-[0_0_20px_rgba(34,197,94,0.1)]">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <span>📋</span> Answer Breakdown
            </h3>
            <div className="space-y-3">
              {answers.map((ans, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-gray-800 p-4 bg-black/40 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-semibold text-gray-300">Q{idx + 1}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                        ans.score >= 8 ? "bg-emerald-500/20 text-emerald-400" :
                        ans.score >= 5 ? "bg-amber-500/20 text-amber-400" :
                        "bg-rose-500/20 text-rose-400"
                      }`}>
                        {ans.score}/10
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 italic truncate max-w-[300px]">
                      "{ans.question}"
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {ans.answer.length > 100
                        ? ans.answer.slice(0, 100) + "..."
                        : ans.answer}
                    </p>
                  </div>
                  <div className="text-right hidden lg:block">
                    <p className="text-xs text-gray-500">Feedback</p>
                    <p className="text-xs text-gray-400 italic">
                      {ans.feedback}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <button
              onClick={restartInterview}
              className="flex-1 py-4 rounded-xl border border-gray-700 text-gray-300 font-semibold hover:border-green-500 hover:text-green-400 transition-all"
            >
              🔄 Retry Interview
            </button>
            <button
              onClick={() => setPhase("config")}
              className="px-8 py-4 rounded-xl bg-green-600 text-white font-bold shadow-[0_0_25px_rgba(34,197,94,0.4)] hover:bg-green-700 hover:scale-[1.02] transition-all"
            >
              ⚙ Change Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
