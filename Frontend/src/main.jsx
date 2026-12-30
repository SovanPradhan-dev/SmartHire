import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { installAuthInterceptor } from "./services/apiClient";
import "./index.css";

/* Redirect to sign-in once whenever any authenticated API call returns 401 */
installAuthInterceptor();

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
