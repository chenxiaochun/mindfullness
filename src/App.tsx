import Home from "@/pages/Home";
import MeditationPractice from "@/pages/MeditationPractice";
import BreathingExercise from "@/pages/BreathingExercise";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import HelpCenter from "@/pages/HelpCenter";
import { useState, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { AuthContext } from '@/contexts/authContext';
import { useTheme } from "@/hooks/useTheme";

// Default meditation course data
const defaultMeditationCourse = {
  id: 1,
  title: "Mindfulness Basics",
  duration: "10 minutes",
  description: "A basic mindfulness meditation to help you focus on the present moment.",
  image: "/images/meditation.jpg"
};

// Default breathing exercise data
const defaultBreathingExercise = {
  id: 1,
  title: "4-7-8 Breathing",
  description: "A powerful breathing technique to help you relax and reduce stress."
};

// Meditation Practice Page Component with default props
const MeditationPracticePage = () => {
  const navigate = useNavigate();
  
  const handleClose = () => {
    navigate(-1);
  };
  
  return (
    <MeditationPractice course={defaultMeditationCourse} onClose={handleClose} />
  );
};

// Breathing Exercise Page Component with default props
const BreathingExercisePage = () => {
  const navigate = useNavigate();
  
  const handleClose = () => {
    navigate(-1);
  };
  
  return (
    <BreathingExercise exercise={defaultBreathingExercise} onClose={handleClose} />
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Default login state for demonstration
  const { theme } = useTheme();

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [theme]);

  const logout = () => {
    setIsAuthenticated(false);
  };

  // Hide loading state when the app is fully loaded
  useEffect(() => {
    const loadingState = document.getElementById('loading-state');
    if (loadingState) {
      // Ensure the loading state is hidden after a short delay for better user experience
      setTimeout(() => {
        loadingState.style.display = 'none';
      }, 500);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, setIsAuthenticated, logout }}
    >
      <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/meditation" element={<MeditationPracticePage />} />
          <Route path="/breathing" element={<BreathingExercisePage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/help-center" element={<HelpCenter />} />
          <Route path="*" element={<div className="text-center text-xl mt-10">Page not found</div>} />
        </Routes>
    </AuthContext.Provider>
  );
}
