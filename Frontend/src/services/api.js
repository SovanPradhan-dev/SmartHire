import axios from "axios";

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "");
const MODEL_URL = (import.meta.env.VITE_MODEL_URL || BACKEND_URL).replace(/\/$/, "");
const QUESTION_GENERATION_SERVICE_URL = (import.meta.env.VITE_QUESTION_GENERATION_SERVICE_URL || "http://localhost:8000").replace(/\/$/, "");
export const matchCVJD = (formData) =>
  axios.post(`${MODEL_URL}/match`, formData);

export const healthCheck = () =>
  axios.get(`${MODEL_URL}/match/health`);

export const generateQuestions = (formData) =>
  axios.post(`${QUESTION_GENERATION_SERVICE_URL}/generate`, formData);


export { BACKEND_URL, MODEL_URL, QUESTION_GENERATION_SERVICE_URL };
