import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { toast } from "sonner";
import { idbService, type MeditationRecord, type StreakData } from "@/lib/idbService";

interface MeditationPracticeProps {
  course: {
    id: number;
    title: string;
    duration: string;
    description: string;
    image: string;
  };
  onClose: () => void;
}

// Convert duration string to minutes
const durationToMinutes = (duration: string): number => {
  const match = duration.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 10;
};

export default function MeditationPractice({ course, onClose }: MeditationPracticeProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [remainingTime, setRemainingTime] = useState(durationToMinutes(course.duration) * 60);
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef<number | null>(null);
  const totalSeconds = durationToMinutes(course.duration) * 60;
  
  // Format time display
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Handle play/pause
  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };
  
  // Handle mute toggle
  const toggleMute = () => {
    setIsMuted(!isMuted);
  };
  
  // Handle skip (end early)
  const handleSkip = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Calculate actual practice time
    const practiceTimeInMinutes = Math.round((totalSeconds - remainingTime) / 60);
    
    // If practice time is too short, do not save record
    if (practiceTimeInMinutes < 1) {
      toast.info("Practice time too short, record not saved");
      onClose();
      return;
    }
    
    try {
      // Save practice record
      await idbService.addMeditationRecord({
        date: new Date(),
        duration: practiceTimeInMinutes,
        type: 'meditation',
        courseId: course.id,
        courseName: course.title
      });
      
      // Update streak data
      await updateStreak();
      
      toast.success(`Congratulations on completing ${practiceTimeInMinutes} minutes of meditation practice!`);
      onClose();
    } catch (error) {
      console.error("Failed to save practice record:", error);
      toast.error("Failed to save practice record, please try again");
    }
  };
  
  // Update streak data
  const updateStreak = async () => {
    try {
      const streakData = await idbService.getStreakData();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const lastPracticeDate = new Date(streakData.lastPracticeDate);
      lastPracticeDate.setHours(0, 0, 0, 0);
      
      // Calculate date difference (in days)
      const dayDiff = Math.floor((today.getTime() - lastPracticeDate.getTime()) / (1000 * 60 * 60 * 24));
      
      let newCurrentStreak = streakData.current;
      
      // If it's a consecutive day
      if (dayDiff === 1) {
        newCurrentStreak++;
      }
      // If it's the same day (possible repeated practice)
      else if (dayDiff === 0) {
        // Keep current streak unchanged
      }
      // If there's an interruption
      else {
        newCurrentStreak = 1;
      }
      
      // Update best streak
      const newBestStreak = Math.max(newCurrentStreak, streakData.best);
      
      // Save updated streak data
      await idbService.updateStreakData({
        current: newCurrentStreak,
        best: newBestStreak,
        lastPracticeDate: today
      });
    } catch (error) {
      console.error("Failed to update streak data:", error);
    }
  };
  
  // Timer logic
  useEffect(() => {
    if (isPlaying && remainingTime > 0) {
      timerRef.current = setInterval(() => {
        setRemainingTime((prevTime) => {
          if (prevTime <= 1) {
            // Timer ended
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            handleSkip(); // Auto save record
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Cleanup function
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, remainingTime]);
  
  // Calculate progress percentage
  const progressPercentage = ((totalSeconds - remainingTime) / totalSeconds) * 100;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl"
      >
        {/* Top close button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black/20 text-white rounded-full backdrop-blur-sm hover:bg-black/30 transition-colors"
        >
          <X size={20} />
        </button>
        
        {/* Background image */}
        <div className="h-48 relative">
          <img 
            src={course.image} 
            alt={course.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
          
          {/* Course information */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <h2 className="text-2xl font-bold mb-1">{course.title}</h2>
            <p className="text-sm text-gray-200">{course.description}</p>
          </div>
        </div>
        
        {/* Timer and control area */}
        <div className="p-6">
          {/* Progress bar */}
          <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded-full mb-8 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, ease: "linear" }}
              className="h-full bg-blue-500 rounded-full"
            />
          </div>
          
          {/* Timer display */}
          <div className="flex justify-center mb-8">
            <motion.div 
              initial={{ scale: 1 }}
              animate={{ scale: isPlaying ? 1.05 : 1 }}
              transition={{ duration: 0.2 }}
              className="text-4xl font-mono font-bold text-slate-800 dark:text-white"
            >
              {formatTime(remainingTime)}
            </motion.div>
          </div>
          
          {/* Control buttons */}
          <div className="flex justify-center items-center gap-8">
            <button 
              onClick={toggleMute}
              className="p-3 text-slate-600 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
            >
              {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
            </button>
            
            <button 
              onClick={togglePlayPause}
              className="w-16 h-16 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg hover:bg-blue-600 transition-colors"
            >
              {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
            </button>
            
            <button 
              onClick={handleSkip}
              className="p-3 text-slate-600 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
            >
              <SkipForward size={24} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}