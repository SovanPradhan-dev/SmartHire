import React from "react";
import { Routes, Route } from "react-router-dom";
import Nav from "./component/Nav";
import SidebarLayout from "./component/SidebarLayout";
import Footer from "./component/footer.jsx";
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
        <Route path="/" element={<><LandingPage /><Footer /></>} />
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
          path="/interview"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <UploadPage />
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

        {/* Standalone pages */}
        <Route path="/test" element={<Testing />} />
      </Routes>
    </>
  );
}

export default App;
