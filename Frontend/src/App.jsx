import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Nav from "./component/Nav";
import SidebarLayout from "./component/SidebarLayout";
import QuizApp from "./component/QuizApp";
import Signin from "./component/signin.jsx";
import Signup from "./component/signup.jsx";
import ProtectedRoute from "./component/protectedroute.jsx";
import Leaderboard from "./component/dashboard.jsx";
import UploadPage from "./component/uploader.jsx";
import ResultPage from "./component/matchrerasult.jsx";
import LandingPage from "./component/homepage.jsx";
import About from "./pages/about";
import Contact from "./pages/contact";
import Features from "./pages/feature";
import Compiler from "./component/Compiler.jsx";
import Voice from "./component/Voice.jsx";
import Testing from "./component/Testing.jsx";
import Profile from "./component/Profile.jsx";
import AuthCallback from "./component/AuthCallback.jsx";

function App() {
  return (
    <>
      <Nav />
      <Routes>
        {/* Public pages - no sidebar */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />
        <Route path="/contact" element={<Contact />} />

        {/* App pages - with sidebar */}
        <Route
          path="/quiz"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <QuizApp />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/voice"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <Voice />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/compiler"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <Compiler />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/interviewer"
          element={
            <SidebarLayout>
              <Leaderboard />
            </SidebarLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <SidebarLayout>
              <Profile />
            </SidebarLayout>
          }
        />
        <Route
          path="/result"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <ResultPage />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />

        {/* Standalone pages - full home screen UI */}
        <Route
          path="/interview"
          element={
            <ProtectedRoute>
              <UploadPage />
            </ProtectedRoute>
          }
        />
        <Route path="/test" element={<Testing />} />

        {/* Unknown routes fall back to home instead of a blank screen */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
