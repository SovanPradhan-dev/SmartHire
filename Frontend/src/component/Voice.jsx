import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  Clock3,
  Headphones,
  Keyboard,
  Lightbulb,
  LoaderCircle,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "https://smarthire-wi52.onrender.com").replace(/\/$/, "");
const TOPICS = [
  "All topics",
  "JavaScript",
  "React",
  "Node.js",
  "Databases",
  "Web Security",
  "CSS",
  "Web APIs",
  "Authentication",
];
const DIFFICULTIES = [
  { value: "easy", label: "Easy", hint: "Build confidence" },
  { value: "medium", label: "Medium", hint: "Go deeper" },
  { value: "hard", label: "Hard", hint: "Challenge yourself" },
];
const QUESTION_COUNTS = [3, 5, 7, 10];
const ANSWER_TIMES = [45, 60, 90];
const BASE_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function getEyePosition(landmarks) {
  if (landmarks.length < 474) return null;
  const horizontal = [
    [33, 133, 468],
    [362, 263, 473],
  ].map(([first, second, iris]) => {
    const minX = Math.min(landmarks[first].x, landmarks[second].x);
    const width = Math.abs(landmarks[first].x - landmarks[second].x);
    return width > 0 ? (landmarks[iris].x - minX) / width : null;
  });
  const vertical = [
    [159, 145, 468],
    [386, 374, 473],
  ].map(([upper, lower, iris]) => {
    const minY = Math.min(landmarks[upper].y, landmarks[lower].y);
    const height = Math.abs(landmarks[upper].y - landmarks[lower].y);
    return height > 0 ? (landmarks[iris].y - minY) / height : null;
  });
  if (horizontal.some((value) => value === null) || vertical.some((value) => value === null)) {
    return null;
  }
  return {
    x: horizontal.reduce((sum, value) => sum + value, 0) / horizontal.length,
    y: vertical.reduce((sum, value) => sum + value, 0) / vertical.length,
  };
}

function getFaceBounds(landmarks, imageWidth, imageHeight) {
  const xs = landmarks.map((point) => point.x);
  const ys = landmarks.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    originX: minX * imageWidth,
    originY: minY * imageHeight,
    width: (maxX - minX) * imageWidth,
    height: (maxY - minY) * imageHeight,
    imageWidth,
    imageHeight,
  };
}

function getGazeGuidance(status, gazeState, calibrated, progress) {
  if (status === "off") return "Enable monitoring to estimate gaze";
  if (status === "loading") return "Waiting for camera and face landmarks";
  if (status === "error") return "Gaze estimate unavailable";
  if (gazeState === "away") return "Gaze appears away from your calibrated center";
  if (gazeState === "centered") return "Gaze appears near your calibrated center";
  if (gazeState === "no-face") return "Gaze estimate unavailable — no face detected";
  if (gazeState === "multiple") return "Gaze estimate paused while multiple faces are present";
  if (gazeState === "calibrating") return `Calibrating gaze… ${progress}/12`;
  return calibrated
    ? "Look toward the center of your screen"
    : "Calibrate while looking at the screen center";
}

function OptionButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
        active
          ? "border-green-500 bg-green-500/10 text-green-300"
          : "border-gray-700 bg-gray-950/60 text-gray-400 hover:border-gray-500 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export default function VoiceInterview() {
  const [phase, setPhase] = useState("setup");
  const [config, setConfig] = useState({
    topic: "All topics",
    difficulty: "easy",
    questionCount: 5,
    answerTime: 60,
  });
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(config.answerTime);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("idle");
  const [faceTracking, setFaceTracking] = useState("off");
  const [faceMessage, setFaceMessage] = useState("");
  const [faceCount, setFaceCount] = useState(0);
  const [faceBox, setFaceBox] = useState(null);
  const [gazeState, setGazeState] = useState("uncalibrated");
  const [gazeCalibrated, setGazeCalibrated] = useState(false);
  const [isCalibratingGaze, setIsCalibratingGaze] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [hasMonitored, setHasMonitored] = useState(false);
  const [monitorStats, setMonitorStats] = useState({
    gazeAwayEvents: 0,
    gazeAwaySeconds: 0,
    noFaceEvents: 0,
    noFaceSeconds: 0,
    multipleFaceEvents: 0,
    tabAwayEvents: 0,
    tabAwaySeconds: 0,
  });

  const recognitionRef = useRef(null);
  const listeningRef = useRef(false);
  const evaluatingRef = useRef(false);
  const speechRef = useRef(null);
  const answerRef = useRef(answerText);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const trackingFrameRef = useRef(null);
  const trackingGenerationRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);
  const lastDetectionAtRef = useRef(0);
  const gazeBaselineRef = useRef(null);
  const gazeSamplesRef = useRef([]);
  const calibratingGazeRef = useRef(false);
  const monitoringSessionRef = useRef(false);
  const tabAwayRef = useRef({ startedAt: null, events: 0, seconds: 0 });
  const monitorRef = useRef({
    gazeAwayEvents: 0,
    gazeAwaySeconds: 0,
    noFaceEvents: 0,
    noFaceSeconds: 0,
    multipleFaceEvents: 0,
    lastSampleAt: 0,
    lastRenderAt: 0,
    noFaceSince: null,
    noFaceRecorded: false,
    gazeAwaySince: null,
    gazeAwayRecorded: false,
    multipleFacesPresent: false,
  });
  const currentQuestion = questions[currentIndex];
  const scoreTotal = answers.reduce((sum, answer) => sum + answer.score, 0);
  const averageScore = answers.length ? (scoreTotal / answers.length).toFixed(1) : "0.0";
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;
  const overallProgress = questions.length
    ? (answers.length / questions.length) * 100
    : 0;
  const faceGuidance =
    faceTracking === "loading"
      ? "Starting the local face tracker…"
      : faceTracking === "error"
        ? faceMessage
        : faceCount === 0
          ? "Move into the camera frame"
          : faceCount > 1
            ? "Only one person should be in frame"
            : !faceBox
              ? "Finding your position…"
              : faceBox.width / faceBox.imageWidth < 0.16
                ? "Move a little closer to the camera"
                : faceBox.width / faceBox.imageWidth > 0.62
                  ? "Move a little farther from the camera"
                  : (faceBox.originX + faceBox.width / 2) / faceBox.imageWidth < 0.35 ||
                      (faceBox.originX + faceBox.width / 2) / faceBox.imageWidth > 0.65
                    ? "Center yourself in the frame"
                    : "Good framing — face centered";
  const gazeGuidance = getGazeGuidance(
    faceTracking,
    gazeState,
    gazeCalibrated,
    calibrationProgress
  );

  const stopFaceTracking = useCallback(() => {
    trackingGenerationRef.current += 1;
    if (trackingFrameRef.current !== null) {
      cancelAnimationFrame(trackingFrameRef.current);
      trackingFrameRef.current = null;
    }
    detectorRef.current?.close();
    detectorRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    lastVideoTimeRef.current = -1;
    lastDetectionAtRef.current = 0;
    calibratingGazeRef.current = false;
    setIsCalibratingGaze(false);
    setMonitorStats({
      gazeAwayEvents: monitorRef.current.gazeAwayEvents,
      gazeAwaySeconds: Math.floor(monitorRef.current.gazeAwaySeconds),
      noFaceEvents: monitorRef.current.noFaceEvents,
      noFaceSeconds: Math.floor(monitorRef.current.noFaceSeconds),
      multipleFaceEvents: monitorRef.current.multipleFaceEvents,
      tabAwayEvents: tabAwayRef.current.events,
      tabAwaySeconds: tabAwayRef.current.seconds,
    });
    setFaceTracking("off");
    setFaceMessage("");
    setFaceCount(0);
    setFaceBox(null);
  }, []);

  useEffect(() => {
    answerRef.current = answerText;
  }, [answerText]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      const tabAway = tabAwayRef.current;
      if (document.visibilityState === "hidden") {
        if (monitoringSessionRef.current && tabAway.startedAt === null) {
          tabAway.startedAt = Date.now();
        }
        return;
      }
      if (tabAway.startedAt === null) return;
      tabAway.events += 1;
      tabAway.seconds += Math.round((Date.now() - tabAway.startedAt) / 1000);
      tabAway.startedAt = null;
      setMonitorStats((current) => ({
        ...current,
        tabAwayEvents: tabAway.events,
        tabAwaySeconds: tabAway.seconds,
      }));
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return undefined;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();
      setAnswerText(transcript);
    };
    recognition.onerror = (event) => {
      listeningRef.current = false;
      setIsListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError("Microphone access was denied. Allow it in your browser or type your answer instead.");
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setError("Voice capture stopped unexpectedly. You can continue by typing your answer.");
      }
    };
    recognition.onend = () => {
      listeningRef.current = false;
      setIsListening(false);
    };
    recognitionRef.current = recognition;

    return () => {
      listeningRef.current = false;
      recognition.stop();
    };
  }, []);

  useEffect(() => {
    if (phase !== "active" || isTimerPaused || timeLeft <= 0) return undefined;
    const timer = window.setInterval(() => {
      setTimeLeft((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, isTimerPaused, timeLeft]);

  useEffect(() => {
    if (phase === "active" && timeLeft === 0 && listeningRef.current) {
      recognitionRef.current?.stop();
    }
  }, [phase, timeLeft]);

  useEffect(() => {
    if (phase !== "results" || saveStatus !== "idle") return undefined;
    let active = true;
    setSaveStatus("saving");
    axios
      .patch(
        `${API_BASE}/inter/submit`,
        {
          answers: answers.map(({ questionId, answer }) => ({ questionId, answer })),
        },
        { headers: getAuthHeaders() }
      )
      .then(() => {
        if (active) setSaveStatus("saved");
      })
      .catch(() => {
        if (active) setSaveStatus("error");
      });
    return () => {
      active = false;
    };
  }, [phase, saveStatus, scoreTotal, answers]);

  useEffect(
    () => () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    },
    []
  );

  useEffect(
    () => () => {
      trackingGenerationRef.current += 1;
      if (trackingFrameRef.current !== null) {
        cancelAnimationFrame(trackingFrameRef.current);
      }
      detectorRef.current?.close();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    },
    []
  );

  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream || video.srcObject === stream) return;
    video.srcObject = stream;
    video.play().catch(() => {
      if (faceTracking === "tracking") {
        stopFaceTracking();
        setFaceTracking("error");
        setFaceMessage("The camera preview stopped. Enable face tracking again to retry.");
      }
    });
  }, [phase, faceTracking, stopFaceTracking]);

  const stopListening = useCallback(() => {
    listeningRef.current = false;
    setIsListening(false);
    recognitionRef.current?.stop();
  }, []);

  const recordMonitoringFrame = (faces, gazeAway, now) => {
    const stats = monitorRef.current;
    const elapsed = stats.lastSampleAt
      ? Math.min((now - stats.lastSampleAt) / 1000, 0.5)
      : 0;
    stats.lastSampleAt = now;

    if (faces === 0) {
      stats.noFaceSeconds += elapsed;
      if (stats.noFaceSince === null) stats.noFaceSince = now;
      if (!stats.noFaceRecorded && now - stats.noFaceSince >= 2000) {
        stats.noFaceEvents += 1;
        stats.noFaceRecorded = true;
      }
    } else {
      stats.noFaceSince = null;
      stats.noFaceRecorded = false;
    }

    if (faces > 1) {
      if (!stats.multipleFacesPresent) stats.multipleFaceEvents += 1;
      stats.multipleFacesPresent = true;
    } else {
      stats.multipleFacesPresent = false;
    }

    if (gazeAway) {
      stats.gazeAwaySeconds += elapsed;
      if (stats.gazeAwaySince === null) stats.gazeAwaySince = now;
      if (!stats.gazeAwayRecorded && now - stats.gazeAwaySince >= 1500) {
        stats.gazeAwayEvents += 1;
        stats.gazeAwayRecorded = true;
      }
    } else {
      stats.gazeAwaySince = null;
      stats.gazeAwayRecorded = false;
    }

    if (now - stats.lastRenderAt >= 1000) {
      stats.lastRenderAt = now;
      setMonitorStats({
        gazeAwayEvents: stats.gazeAwayEvents,
        gazeAwaySeconds: Math.floor(stats.gazeAwaySeconds),
        noFaceEvents: stats.noFaceEvents,
        noFaceSeconds: Math.floor(stats.noFaceSeconds),
        multipleFaceEvents: stats.multipleFaceEvents,
        tabAwayEvents: tabAwayRef.current.events,
        tabAwaySeconds: tabAwayRef.current.seconds,
      });
    }
  };

  const beginGazeCalibration = () => {
    if (faceTracking !== "tracking") return;
    gazeSamplesRef.current = [];
    calibratingGazeRef.current = true;
    setCalibrationProgress(0);
    setGazeState("calibrating");
    setIsCalibratingGaze(true);
  };

  const cancelGazeCalibration = () => {
    calibratingGazeRef.current = false;
    gazeSamplesRef.current = [];
    setIsCalibratingGaze(false);
    setCalibrationProgress(0);
    setGazeState(gazeCalibrated ? "centered" : "uncalibrated");
  };

  const startFaceTracking = async () => {
    if (faceTracking === "loading" || faceTracking === "tracking") return;
    const generation = trackingGenerationRef.current + 1;
    trackingGenerationRef.current = generation;
    setFaceTracking("loading");
    setFaceMessage("");
    setHasMonitored(true);
    setFaceCount(0);
    setFaceBox(null);
    monitorRef.current.lastSampleAt = 0;
    monitorRef.current.noFaceSince = null;
    monitorRef.current.noFaceRecorded = false;
    monitorRef.current.gazeAwaySince = null;
    monitorRef.current.gazeAwayRecorded = false;
    monitorRef.current.multipleFacesPresent = false;
    lastDetectionAtRef.current = 0;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access requires a secure browser connection.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
      });
      if (generation !== trackingGenerationRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) throw new Error("The camera preview is unavailable.");
      video.srcObject = stream;
      await video.play();

      const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
      const visionFiles = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm"
      );
      if (generation !== trackingGenerationRef.current) return;

      const detector = await FaceLandmarker.createFromOptions(visionFiles, {
        baseOptions: {
          modelAssetPath: `${import.meta.env.BASE_URL}models/face_landmarker.task`,
        },
        runningMode: "VIDEO",
        numFaces: 2,
        minFaceDetectionConfidence: 0.6,
        minFacePresenceConfidence: 0.6,
        minTrackingConfidence: 0.6,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      });
      if (generation !== trackingGenerationRef.current) {
        detector.close();
        return;
      }

      detectorRef.current = detector;
      setFaceTracking("tracking");

      const detectFrame = () => {
        if (generation !== trackingGenerationRef.current) return;
        const activeVideo = videoRef.current;
        const now = performance.now();
        if (
          activeVideo &&
          activeVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
          activeVideo.currentTime !== lastVideoTimeRef.current &&
          now - lastDetectionAtRef.current >= 180
        ) {
          try {
            const result = detector.detectForVideo(activeVideo, now);
            const faces = result.faceLandmarks || [];
            const face = faces[0];
            const gaze = faces.length === 1 ? getEyePosition(face) : null;
            const baseline = gazeBaselineRef.current;
            const gazeAway =
              Boolean(gaze && baseline) &&
              (Math.abs(gaze.x - baseline.x) > 0.18 ||
                Math.abs(gaze.y - baseline.y) > 0.22);

            if (calibratingGazeRef.current && gaze) {
              const samples = gazeSamplesRef.current;
              samples.push(gaze);
              setCalibrationProgress(samples.length);
              if (samples.length >= 12) {
                const calibrated = samples.reduce(
                  (total, sample) => ({
                    x: total.x + sample.x / samples.length,
                    y: total.y + sample.y / samples.length,
                  }),
                  { x: 0, y: 0 }
                );
                gazeBaselineRef.current = calibrated;
                calibratingGazeRef.current = false;
                setGazeCalibrated(true);
                setIsCalibratingGaze(false);
                setGazeState("centered");
              }
            } else if (faces.length === 0) {
              setGazeState("no-face");
            } else if (faces.length > 1) {
              setGazeState("multiple");
            } else if (!gaze || !baseline) {
              setGazeState("uncalibrated");
            } else {
              setGazeState(gazeAway ? "away" : "centered");
            }

            setFaceCount(faces.length);
            setFaceBox(
              face
                ? getFaceBounds(face, activeVideo.videoWidth, activeVideo.videoHeight)
                : null
            );
            lastVideoTimeRef.current = activeVideo.currentTime;
            lastDetectionAtRef.current = now;
            recordMonitoringFrame(faces.length, gazeAway, now);
          } catch {
            if (generation === trackingGenerationRef.current) {
              stopFaceTracking();
              setFaceTracking("error");
              setFaceMessage("Face tracking stopped unexpectedly. Enable it again to retry.");
            }
            return;
          }
        }
        trackingFrameRef.current = requestAnimationFrame(detectFrame);
      };

      trackingFrameRef.current = requestAnimationFrame(detectFrame);
    } catch (trackingError) {
      if (generation !== trackingGenerationRef.current) return;
      const message =
        trackingError.name === "NotAllowedError" || trackingError.name === "PermissionDeniedError"
          ? "Camera permission was denied. Allow camera access in your browser and retry."
          : trackingError.name === "NotFoundError"
            ? "No camera was found. Connect a camera or continue without face tracking."
            : "Could not start face tracking. Check camera access and your internet connection, then retry.";
      stopFaceTracking();
      setFaceTracking("error");
      setFaceMessage(message);
    }
  };

  const startInterview = async () => {
    setPhase("loading");
    setError("");
    setSaveStatus("idle");
    setHasMonitored(false);
    setGazeCalibrated(false);
    setGazeState("uncalibrated");
    setIsCalibratingGaze(false);
    setCalibrationProgress(0);
    gazeBaselineRef.current = null;
    gazeSamplesRef.current = [];
    monitorRef.current = {
      gazeAwayEvents: 0,
      gazeAwaySeconds: 0,
      noFaceEvents: 0,
      noFaceSeconds: 0,
      multipleFaceEvents: 0,
      lastSampleAt: 0,
      lastRenderAt: 0,
      noFaceSince: null,
      noFaceRecorded: false,
      gazeAwaySince: null,
      gazeAwayRecorded: false,
      multipleFacesPresent: false,
    };
    tabAwayRef.current = { startedAt: null, events: 0, seconds: 0 };
    setMonitorStats({
      gazeAwayEvents: 0,
      gazeAwaySeconds: 0,
      noFaceEvents: 0,
      noFaceSeconds: 0,
      multipleFaceEvents: 0,
      tabAwayEvents: 0,
      tabAwaySeconds: 0,
    });
    try {
      const response = await axios.get(`${API_BASE}/inter/getques`, {
        params: {
          topic: config.topic,
          difficulty: config.difficulty,
          count: config.questionCount,
        },
      });
      const loadedQuestions = Array.isArray(response.data) ? response.data : [];
      if (!loadedQuestions.length) {
        setError("No questions match those settings yet. Try another topic or difficulty.");
        setPhase("setup");
        return;
      }
      setQuestions(loadedQuestions);
      monitoringSessionRef.current = true;
      setCurrentIndex(0);
      setAnswers([]);
      setAnswerText("");
      setTimeLeft(config.answerTime);
      setIsTimerPaused(false);
      setPhase("active");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not load interview questions. Check that the server is available and try again."
      );
      setPhase("setup");
    }
  };

  const toggleListening = () => {
    if (listeningRef.current) {
      stopListening();
      return;
    }
    setError("");
    if (!recognitionRef.current) {
      setError("Voice capture is not supported in this browser. You can still type your answer below.");
      return;
    }
    try {
      recognitionRef.current.start();
      listeningRef.current = true;
      setIsListening(true);
    } catch {
      setError("Voice capture is already active. Pause it before trying again.");
    }
  };

  const readQuestionAloud = () => {
    if (!window.speechSynthesis || !currentQuestion) {
      setError("Question playback is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentQuestion.question);
    utterance.lang = "en-US";
    utterance.rate = 0.95;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const evaluateCurrentAnswer = async (skipped = false) => {
    if (evaluatingRef.current || !currentQuestion) return;
    evaluatingRef.current = true;
    stopListening();
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setIsEvaluating(true);
    setError("");
    try {
      const response = await axios.post(
        `${API_BASE}/inter/evaluate`,
        {
          questionId: currentQuestion._id,
          answer: skipped ? "" : answerRef.current,
        },
        { headers: getAuthHeaders() }
      );
      const result = response.data.data;
      const evaluatedAnswer = {
        questionId: currentQuestion._id,
        question: currentQuestion.question,
        topic: currentQuestion.topic,
        answer: skipped ? "" : answerRef.current.trim(),
        skipped,
        score: result.score,
        feedback: result.feedback,
        matchedKeywords: result.matchedKeywords || [],
        missingKeywords: result.missingKeywords || [],
        correctAnswers: result.correctAnswers || [result.correctAnswer].filter(Boolean),
      };
      setAnswers((previous) => [...previous, evaluatedAnswer]);
      setPhase("feedback");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "We couldn't evaluate that answer. Your response is still here—please try again."
      );
    } finally {
      evaluatingRef.current = false;
      setIsEvaluating(false);
    }
  };

  const moveToNextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      stopFaceTracking();
      monitoringSessionRef.current = false;
      setPhase("results");
      return;
    }
    setCurrentIndex((index) => index + 1);
    setAnswerText("");
    setTimeLeft(config.answerTime);
    setIsTimerPaused(false);
    setError("");
    setPhase("active");
  };

  const restartInterview = () => {
    stopListening();
    stopFaceTracking();
    window.speechSynthesis?.cancel();
    setQuestions([]);
    setAnswers([]);
    setCurrentIndex(0);
    setAnswerText("");
    setTimeLeft(config.answerTime);
    setIsTimerPaused(false);
    setError("");
    setSaveStatus("idle");
    monitoringSessionRef.current = false;
    setPhase("setup");
  };

  const scoreLabel =
    scoreTotal >= questions.length * 8
      ? "Excellent work"
      : scoreTotal >= questions.length * 6
        ? "Strong progress"
        : "Keep building";
  const lastAnswer = answers[answers.length - 1];

  if (phase === "loading") {
    return (
      <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-gray-950 px-6 text-white">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-500/30 bg-green-500/10 text-green-400">
            <LoaderCircle className="animate-spin" size={26} />
          </div>
          <h1 className="text-xl font-semibold">Building your practice set</h1>
          <p className="mt-2 text-sm text-gray-500">Finding questions that match your settings…</p>
        </div>
      </main>
    );
  }

  if (phase === "setup") {
    return (
      <main className="min-h-[calc(100vh-3.5rem)] bg-gray-950 px-4 py-10 text-white sm:px-6 lg:py-14">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <section className="max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-green-400">
              <Sparkles size={14} /> SmartHire practice studio
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Speak with confidence.
              <span className="mt-1 block text-green-400">Grow with every answer.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-gray-400">
              A focused, low-pressure interview practice session. Answer by voice or
              text, get instant concept-level feedback, and see exactly where to improve.
            </p>
            <div className="mt-9 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Mic, title: "Voice or text", detail: "Choose what works for you" },
                { icon: Target, title: "Useful feedback", detail: "See strengths and gaps" },
                { icon: Clock3, title: "Your pace", detail: "Pause or use the timer" },
              ].map(({ icon: Icon, title, detail }) => (
                <div key={title} className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
                  <Icon className="mb-3 text-green-400" size={18} />
                  <p className="text-sm font-semibold text-gray-200">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">{detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5 shadow-2xl shadow-black/30 sm:p-7">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Session setup</p>
                <h2 className="mt-2 text-xl font-semibold">Make it yours</h2>
              </div>
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-2.5 text-green-400">
                <Headphones size={20} />
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-200">Choose a topic</label>
                  <span className="text-xs text-gray-500">Pick one to focus</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((topic) => (
                    <OptionButton
                      key={topic}
                      active={config.topic === topic}
                      onClick={() => setConfig((value) => ({ ...value, topic }))}
                    >
                      {topic}
                    </OptionButton>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-gray-200">Difficulty</label>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map(({ value, label, hint }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setConfig((current) => ({ ...current, difficulty: value }))}
                      className={`rounded-lg border p-3 text-left transition ${
                        config.difficulty === value
                          ? "border-green-500/60 bg-green-500/10"
                          : "border-gray-700 bg-gray-950/60 hover:border-gray-500"
                      }`}
                    >
                      <span className={`block text-sm font-semibold ${config.difficulty === value ? "text-green-300" : "text-gray-300"}`}>
                        {label}
                      </span>
                      <span className="mt-1 block text-[11px] text-gray-500">{hint}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-200">Questions</label>
                  <div className="flex gap-2">
                    {QUESTION_COUNTS.map((count) => (
                      <OptionButton
                        key={count}
                        active={config.questionCount === count}
                        onClick={() => setConfig((value) => ({ ...value, questionCount: count }))}
                      >
                        {count}
                      </OptionButton>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-200">Time per answer</label>
                  <div className="flex gap-2">
                    {ANSWER_TIMES.map((seconds) => (
                      <OptionButton
                        key={seconds}
                        active={config.answerTime === seconds}
                        onClick={() => setConfig((value) => ({ ...value, answerTime: seconds }))}
                      >
                        {seconds}s
                      </OptionButton>
                    ))}
                  </div>
                </div>
              </div>

              {error && (
                <div role="alert" className="rounded-lg border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-300">
                  {error}
                </div>
              )}
              <button
                type="button"
                onClick={startInterview}
                className={`${BASE_BUTTON} w-full bg-green-600 px-5 py-3.5 text-sm text-white shadow-lg shadow-green-950/40 hover:bg-green-500`}
              >
                Start practice <ArrowRight size={17} />
              </button>
              <p className="text-center text-xs text-gray-600">
                <ShieldCheck className="mr-1 inline-block text-green-500" size={13} />
                Microphone and camera are opt-in. Video is analyzed on your device and never uploaded.
              </p>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (phase === "active") {
    const remainingPercent = (timeLeft / config.answerTime) * 100;
    return (
      <main className="min-h-[calc(100vh-3.5rem)] bg-gray-950 px-4 py-6 text-white sm:px-6">
        <div className="mx-auto max-w-5xl">
          <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={restartInterview}
                aria-label="Exit interview"
                className="rounded-lg border border-gray-800 bg-gray-900 p-2 text-gray-400 transition hover:border-gray-600 hover:text-white"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <p className="text-sm font-semibold">Voice interview</p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {currentQuestion?.topic || config.topic} <span className="px-1">·</span> {config.difficulty}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-gray-800 bg-gray-900 px-3 py-2">
              <div className={`h-2 w-2 rounded-full ${isListening ? "animate-pulse bg-green-400" : "bg-gray-600"}`} />
              <span className="text-xs font-medium text-gray-400">
                {isListening ? "Listening" : "Ready when you are"}
              </span>
              <span className="h-4 border-l border-gray-700" />
              <Clock3 size={15} className={timeLeft <= 10 ? "text-amber-400" : "text-gray-500"} />
              <span className={`min-w-10 font-mono text-sm ${timeLeft <= 10 ? "text-amber-300" : "text-gray-200"}`}>
                {formatTime(timeLeft)}
              </span>
              <button
                type="button"
                onClick={() => setIsTimerPaused((paused) => !paused)}
                disabled={timeLeft === 0}
                aria-label={isTimerPaused ? "Resume timer" : "Pause timer"}
                title={isTimerPaused ? "Resume timer" : "Pause timer"}
                className="ml-1 rounded p-1 text-gray-500 transition hover:bg-gray-800 hover:text-green-300 disabled:opacity-40"
              >
                {isTimerPaused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            </div>
          </header>

          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
              <span>Question {currentIndex + 1} of {questions.length}</span>
              <span>{Math.round(progress)}% through session</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-gray-800">
              <div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="flex min-h-[390px] flex-col rounded-2xl border border-gray-800 bg-gray-900/60 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/5 px-3 py-1.5 text-xs font-medium text-green-300">
                  <BookOpen size={14} /> Your question
                </span>
                <button
                  type="button"
                  onClick={readQuestionAloud}
                  className={`${BASE_BUTTON} border border-gray-700 px-3 py-2 text-xs text-gray-300 hover:border-green-500/50 hover:text-green-300`}
                >
                  <Volume2 size={15} /> {isSpeaking ? "Playing…" : "Read aloud"}
                </button>
              </div>

              <div className="my-auto py-10">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-gray-600">
                  Question {String(currentIndex + 1).padStart(2, "0")}
                </p>
                <h1 className="text-2xl font-semibold leading-relaxed tracking-tight text-gray-100 sm:text-3xl">
                  {currentQuestion?.question}
                </h1>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-xs text-gray-500">
                  <span>{timeLeft === 0 ? "Time is up — submit when ready" : isTimerPaused ? "Timer paused" : "Time available"}</span>
                  <span>{Math.round(remainingPercent)}%</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-gray-800">
                  <div
                    className={`h-full rounded-full transition-all ${timeLeft <= 10 ? "bg-amber-400" : "bg-green-500"}`}
                    style={{ width: `${remainingPercent}%` }}
                  />
                </div>
              </div>
            </section>

            <section className="flex flex-col rounded-2xl border border-gray-800 bg-gray-900/60 p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-gray-100">Your answer</h2>
                  <p className="mt-1 text-xs text-gray-500">Speak naturally or type your response</p>
                </div>
                <span className="rounded-md bg-gray-800 px-2 py-1 text-[11px] text-gray-500">
                  {answerText.trim().split(/\s+/).filter(Boolean).length} words
                </span>
              </div>

              <textarea
                value={answerText}
                onChange={(event) => setAnswerText(event.target.value)}
                maxLength={3000}
                aria-label="Your interview answer"
                placeholder={isListening ? "Listening… your words will appear here" : "Type your answer here, or tap the microphone to speak…"}
                className="min-h-[205px] w-full flex-1 resize-y rounded-xl border border-gray-800 bg-gray-950/80 p-4 text-sm leading-6 text-gray-200 outline-none transition placeholder:text-gray-600 focus:border-green-500/60 focus:ring-2 focus:ring-green-500/10"
              />
              <div className="mt-2 flex justify-between text-[11px] text-gray-600">
                <span>{isListening ? "Voice input active — you can edit the transcript" : "Up to 3,000 characters"}</span>
                <span>{answerText.length}/3000</span>
              </div>

              {error && (
                <div role="alert" className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs leading-5 text-amber-200">
                  {error}
                </div>
              )}

              <div className="mt-5 grid grid-cols-[auto_1fr_auto] gap-2">
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`${BASE_BUTTON} border px-4 py-3 text-sm ${
                    isListening
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                      : "border-gray-700 bg-gray-800 text-gray-200 hover:border-green-500/40 hover:text-green-300"
                  }`}
                  aria-label={isListening ? "Stop voice input" : "Start voice input"}
                >
                  {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                  <span className="hidden sm:inline">{isListening ? "Stop" : "Speak"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => evaluateCurrentAnswer(false)}
                  disabled={isEvaluating}
                  className={`${BASE_BUTTON} bg-green-600 px-4 py-3 text-sm text-white hover:bg-green-500`}
                >
                  {isEvaluating ? <LoaderCircle className="animate-spin" size={17} /> : <Send size={16} />}
                  {isEvaluating ? "Reviewing…" : "Submit answer"}
                </button>
                <button
                  type="button"
                  onClick={() => evaluateCurrentAnswer(true)}
                  disabled={isEvaluating}
                  className={`${BASE_BUTTON} border border-gray-700 px-3 py-3 text-sm text-gray-400 hover:text-gray-200`}
                  title="Skip this question"
                >
                  Skip
                </button>
              </div>
              <div className="mt-4 rounded-xl border border-gray-800 bg-gray-950/60 p-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Camera size={17} className="mt-0.5 text-green-400" />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">Exam integrity monitor</p>
                      <p className="mt-1 text-[11px] leading-5 text-gray-500">
                        Face presence, extra faces, tab changes and calibrated gaze estimate. No identity analysis.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={faceTracking === "tracking" ? stopFaceTracking : startFaceTracking}
                    disabled={faceTracking === "loading"}
                    className={`${BASE_BUTTON} border border-gray-700 px-3 py-2 text-xs text-gray-300 hover:border-green-500/50 hover:text-green-300`}
                  >
                    {faceTracking === "loading" ? (
                      <LoaderCircle className="animate-spin" size={14} />
                    ) : faceTracking === "tracking" ? (
                      <CameraOff size={14} />
                    ) : (
                      <Camera size={14} />
                    )}
                    {faceTracking === "loading"
                      ? "Starting…"
                      : faceTracking === "tracking"
                        ? "Turn off"
                        : faceTracking === "error"
                          ? "Try again"
                          : "Enable"}
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg border border-gray-800 bg-black">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className={`h-full w-full object-cover transition-opacity ${
                        faceTracking === "tracking" ? "opacity-100" : "opacity-0"
                      }`}
                      style={{ transform: "scaleX(-1)" }}
                    />
                    {faceTracking !== "tracking" && (
                      <div className="absolute inset-0 flex items-center justify-center text-gray-600">
                        <CameraOff size={19} />
                      </div>
                    )}
                    {faceTracking === "tracking" && faceBox && (
                      <div
                        aria-hidden="true"
                        className="absolute rounded border-2 border-green-400 shadow-[0_0_12px_rgba(74,222,128,0.55)]"
                        style={{
                          left: `${100 - ((faceBox.originX + faceBox.width) / faceBox.imageWidth) * 100}%`,
                          top: `${(faceBox.originY / faceBox.imageHeight) * 100}%`,
                          width: `${(faceBox.width / faceBox.imageWidth) * 100}%`,
                          height: `${(faceBox.height / faceBox.imageHeight) * 100}%`,
                        }}
                      />
                    )}
                  </div>
                  <div aria-live="polite" className="min-w-0 flex-1">
                    <p className={`text-xs font-medium ${
                      faceTracking === "error"
                        ? "text-amber-300"
                        : faceTracking === "tracking" && faceCount > 1
                          ? "text-amber-300"
                        : faceTracking === "tracking" && faceCount === 1
                          ? "text-green-300"
                          : "text-gray-400"
                    }`}>
                      {faceTracking === "off" ? "Camera is off" : faceGuidance}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-gray-600">
                      {faceTracking === "tracking"
                        ? `${faceCount} ${faceCount === 1 ? "face" : "faces"} detected · on-device`
                        : faceTracking === "error"
                          ? "You can keep practicing without camera tracking."
                          : "Camera starts only when you enable tracking."}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 pt-3">
                  <div>
                    <p className="text-xs font-medium text-gray-300">Approximate eye-gaze estimate</p>
                    <p className={`mt-1 text-[11px] ${
                      gazeState === "away" ? "text-amber-300" : "text-gray-500"
                    }`}>
                      {gazeGuidance}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={isCalibratingGaze ? cancelGazeCalibration : beginGazeCalibration}
                    disabled={
                      faceTracking !== "tracking" ||
                      (!isCalibratingGaze && faceCount !== 1)
                    }
                    className={`${BASE_BUTTON} border border-gray-700 px-3 py-2 text-[11px] text-gray-300 hover:border-green-500/50 hover:text-green-300`}
                  >
                    {isCalibratingGaze ? (
                      <LoaderCircle className="animate-spin" size={13} />
                    ) : (
                      <Target size={13} />
                    )}
                    {isCalibratingGaze
                      ? "Cancel calibration"
                      : gazeCalibrated
                        ? "Recalibrate gaze"
                        : "Calibrate gaze"}
                  </button>
                </div>
                <p className="mt-2 text-[10px] leading-4 text-gray-600">
                  Look at the center of your screen for about 2 seconds. Gaze is an estimate, not proof of misconduct or a score input.
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2 border-t border-gray-800 pt-3 text-center">
                  <div>
                    <p className="text-sm font-semibold text-gray-200">
                      {gazeCalibrated ? monitorStats.gazeAwayEvents : "—"}
                    </p>
                    <p className="text-[10px] text-gray-600">
                      {gazeCalibrated ? "gaze flags" : "gaze uncalibrated"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-200">{monitorStats.noFaceEvents}</p>
                    <p className="text-[10px] text-gray-600">face absent</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-200">{monitorStats.multipleFaceEvents}</p>
                    <p className="text-[10px] text-gray-600">extra faces</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-200">{monitorStats.tabAwayEvents}</p>
                    <p className="text-[10px] text-gray-600">tab changes</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-gray-600">
                <Keyboard size={13} /> Voice unavailable? Typing works just as well.
              </div>
            </section>
          </div>
        </div>
      </main>
    );
  }

  if (phase === "feedback") {
    const lastScore = lastAnswer?.score || 0;
    return (
      <main className="min-h-[calc(100vh-3.5rem)] bg-gray-950 px-4 py-10 text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          {faceTracking !== "off" && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-800 bg-gray-900/60 p-4">
              <div className="flex items-center gap-3">
                <div className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg border border-gray-800 bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                    style={{ transform: "scaleX(-1)" }}
                  />
                </div>
                <div aria-live="polite">
                  <p className="text-sm font-medium text-gray-200">
                    {faceTracking === "tracking" ? faceGuidance : "Face tracking is starting"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Camera stays on-device and is not recorded.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={stopFaceTracking}
                className={`${BASE_BUTTON} border border-gray-700 px-3 py-2 text-xs text-gray-300 hover:border-rose-500/40 hover:text-rose-300`}
              >
                <CameraOff size={14} /> Turn off camera
              </button>
            </div>
          )}
          <div className="mb-6 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Question review</p>
            <p className="text-xs text-gray-500">{currentIndex + 1} / {questions.length}</p>
          </div>
          <section className="rounded-2xl border border-gray-800 bg-gray-900/60 p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border text-2xl font-bold ${
                lastScore >= 8
                  ? "border-green-500/30 bg-green-500/10 text-green-300"
                  : lastScore >= 5
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                    : "border-gray-700 bg-gray-800 text-gray-200"
              }`}>
                {lastScore}<span className="text-sm font-medium text-gray-500">/10</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-green-300">{lastAnswer?.skipped ? "Question skipped" : lastScore >= 8 ? "Well explained" : lastScore >= 5 ? "Good foundation" : "A chance to learn"}</p>
                <h1 className="mt-2 text-2xl font-semibold">{lastAnswer?.feedback}</h1>
                <p className="mt-3 text-sm leading-6 text-gray-400">{lastAnswer?.question}</p>
              </div>
            </div>

            {lastAnswer?.answer && (
              <div className="mt-7 rounded-xl border border-gray-800 bg-gray-950/70 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Your response</p>
                <p className="text-sm leading-6 text-gray-300">{lastAnswer.answer}</p>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-green-500/15 bg-green-500/[0.04] p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-green-300">
                  <CheckCircle2 size={16} /> Concepts you covered
                </div>
                {lastAnswer?.matchedKeywords.length ? (
                  <div className="flex flex-wrap gap-2">
                    {lastAnswer.matchedKeywords.map((keyword) => (
                      <span key={keyword} className="rounded-md bg-green-500/10 px-2 py-1 text-xs text-green-200">{keyword}</span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs leading-5 text-gray-500">Try naming the key ideas directly in your explanation.</p>
                )}
              </div>
              <div className="rounded-xl border border-gray-800 bg-gray-950/50 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-300">
                  <Lightbulb size={16} className="text-amber-300" /> Ideas to include
                </div>
                {lastAnswer?.missingKeywords.length ? (
                  <div className="flex flex-wrap gap-2">
                    {lastAnswer.missingKeywords.map((keyword) => (
                      <span key={keyword} className="rounded-md bg-gray-800 px-2 py-1 text-xs text-gray-400">{keyword}</span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs leading-5 text-gray-500">You covered all the key concepts. Nice work.</p>
                )}
              </div>
            </div>

            {lastAnswer?.correctAnswers?.length && (
              <details className="group mt-5 rounded-xl border border-gray-800">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-medium text-gray-300">
                  <span className="inline-flex items-center gap-2"><BookOpen size={15} className="text-green-400" /> See acceptable answer(s)</span>
                  <span className="text-xs text-gray-600 group-open:hidden">Show</span>
                  <span className="hidden text-xs text-gray-600 group-open:inline">Hide</span>
                </summary>
                <div className="border-t border-gray-800 px-4 py-4 space-y-3">
                  {lastAnswer.correctAnswers.map((ans, idx) => (
                    <p key={idx} className="text-sm leading-6 text-gray-400">
                      <span className="text-cyan-400">Option {idx + 1}:</span>{" "}
                      {ans}
                    </p>
                  ))}
                </div>
              </details>
            )}

            <div className="mt-7 flex items-center justify-between border-t border-gray-800 pt-5">
              <div className="text-xs text-gray-500">
                Session score <span className="ml-1 font-semibold text-gray-300">{scoreTotal} pts</span>
              </div>
              <button
                type="button"
                onClick={moveToNextQuestion}
                className={`${BASE_BUTTON} bg-green-600 px-5 py-3 text-sm text-white hover:bg-green-500`}
              >
                {currentIndex + 1 === questions.length ? "View results" : "Next question"}
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-3.5rem)] bg-gray-950 px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/5 px-3 py-1.5 text-xs font-semibold text-green-300">
              <Award size={14} /> Practice complete
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{scoreLabel}</h1>
            <p className="mt-2 text-sm text-gray-500">
              You finished {answers.length} {config.topic === "All topics" ? "interview" : `${config.topic} practice`} questions.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-xs">
            {saveStatus === "saving" && <LoaderCircle className="animate-spin text-gray-400" size={14} />}
            {saveStatus === "saved" && <Check size={14} className="text-green-400" />}
            {saveStatus === "error" && <span className="text-amber-300">Not saved</span>}
            {saveStatus === "idle" && <span className="text-gray-500">Saving score…</span>}
            {saveStatus !== "idle" && saveStatus !== "error" && (
              <span className={saveStatus === "saved" ? "text-green-300" : "text-gray-400"}>
                {saveStatus === "saving" ? "Saving score…" : "Score saved"}
              </span>
            )}
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total score", value: `${scoreTotal}`, note: `out of ${questions.length * 10}`, icon: Award },
            { label: "Average", value: averageScore, note: "out of 10 per answer", icon: BarChart3 },
            { label: "Questions", value: `${answers.length}`, note: "completed", icon: CheckCircle2 },
          ].map(({ label, value, note, icon: Icon }) => (
            <div key={label} className="rounded-xl border border-gray-800 bg-gray-900/60 p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</p>
                <Icon size={17} className="text-green-400" />
              </div>
              <p className="text-3xl font-semibold">{value}</p>
              <p className="mt-1 text-xs text-gray-500">{note}</p>
            </div>
          ))}
        </section>

        {hasMonitored && (
          <section className="mt-6 rounded-xl border border-amber-500/15 bg-amber-500/[0.03] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck size={17} className="text-amber-300" />
              <h2 className="font-semibold">Local exam-monitoring signals</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Gaze away estimate",
                  value: gazeCalibrated ? `${monitorStats.gazeAwayEvents} events` : "Not calibrated",
                  detail: gazeCalibrated
                    ? `${formatTime(monitorStats.gazeAwaySeconds)} total`
                    : "No gaze signals recorded",
                },
                {
                  label: "Face not visible",
                  value: `${monitorStats.noFaceEvents} events`,
                  detail: `${formatTime(monitorStats.noFaceSeconds)} total`,
                },
                {
                  label: "Additional faces",
                  value: `${monitorStats.multipleFaceEvents} appearances`,
                  detail: "while monitoring was enabled",
                },
                {
                  label: "Tab changes",
                  value: `${monitorStats.tabAwayEvents} events`,
                  detail: `${formatTime(monitorStats.tabAwaySeconds)} away`,
                },
              ].map(({ label, value, detail }) => (
                <div key={label} className="rounded-lg border border-gray-800 bg-gray-950/70 p-3">
                  <p className="text-[11px] text-gray-500">{label}</p>
                  <p className="mt-2 text-sm font-semibold text-gray-200">{value}</p>
                  <p className="mt-1 text-[11px] text-gray-600">{detail}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-5 text-gray-500">
              Gaze direction is estimated from webcam iris landmarks and can be inaccurate. These local signals are not uploaded, do not change your score, and should not be treated as evidence of misconduct.
            </p>
          </section>
        )}

        <section className="mt-6 rounded-xl border border-gray-800 bg-gray-900/60 p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Answer review</h2>
              <p className="mt-1 text-xs text-gray-500">Your response and the concepts identified</p>
            </div>
            <div className="hidden items-center gap-2 text-xs text-gray-500 sm:flex">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-800">
                <div className="h-full rounded-full bg-green-500" style={{ width: `${overallProgress}%` }} />
              </div>
              {Math.round(overallProgress)}%
            </div>
          </div>
          <div className="space-y-3">
            {answers.map((answer, index) => (
              <details key={`${answer.question}-${index}`} className="group rounded-xl border border-gray-800 bg-gray-950/50">
                <summary className="flex cursor-pointer list-none items-center gap-4 p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-800 bg-gray-900 text-xs font-semibold text-gray-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-200">{answer.question}</span>
                    <span className="mt-1 block text-xs text-gray-600">{answer.topic || "Interview question"}</span>
                  </span>
                  <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    answer.score >= 8
                      ? "bg-green-500/10 text-green-300"
                      : answer.score >= 5
                        ? "bg-amber-500/10 text-amber-300"
                        : "bg-gray-800 text-gray-400"
                  }`}>
                    {answer.skipped ? "Skipped" : `${answer.score}/10`}
                  </span>
                  <ArrowRight size={15} className="rotate-90 text-gray-600 transition group-open:rotate-[270deg]" />
                </summary>
                <div className="border-t border-gray-800 px-4 py-4 pl-[4.25rem]">
                  {answer.answer && <p className="text-sm leading-6 text-gray-400">{answer.answer}</p>}
                  <p className="mt-3 text-xs leading-5 text-gray-500">{answer.feedback}</p>
                  {!!answer.matchedKeywords.length && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {answer.matchedKeywords.map((keyword) => (
                        <span key={keyword} className="rounded bg-green-500/10 px-2 py-1 text-[11px] text-green-300">{keyword}</span>
                      ))}
                    </div>
                  )}
                  {answer.correctAnswers?.length && (
                    <details className="mt-3">
                      <summary className="cursor-pointer text-xs font-medium text-gray-500 hover:text-green-300">
                        Read acceptable answer(s)
                      </summary>
                      <div className="mt-2 space-y-2">
                        {answer.correctAnswers.map((ans, idx) => (
                          <p key={idx} className="text-xs leading-5 text-gray-500">
                            <span className="text-cyan-400">Option {idx + 1}:</span>{" "}
                            {ans}
                          </p>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>

        {saveStatus === "error" && (
          <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-300">
            <p>Your session is complete, but the score could not be saved to your profile.</p>
            <button
              type="button"
              onClick={() => setSaveStatus("idle")}
              className="rounded-lg border border-amber-500/30 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/10"
            >
              Retry save
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={restartInterview}
            className={`${BASE_BUTTON} flex-1 border border-gray-700 bg-gray-900 px-5 py-3.5 text-sm text-gray-200 hover:border-green-500/40 hover:text-green-300`}
          >
            <RotateCcw size={16} /> Practice again
          </button>
          <button
            type="button"
            onClick={() => setPhase("setup")}
            className={`${BASE_BUTTON} flex-1 bg-green-600 px-5 py-3.5 text-sm text-white hover:bg-green-500`}
          >
            <Sparkles size={16} /> Change session
          </button>
        </div>
      </div>
    </main>
  );
}
