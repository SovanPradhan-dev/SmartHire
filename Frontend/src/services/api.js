import axios from "axios";

export const matchCVJD = (formData) =>
  axios.post(`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "")}/match`, formData);
