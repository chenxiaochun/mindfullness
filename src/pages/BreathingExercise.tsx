import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, SkipForward, X } from "lucide-react";
import { toast } from "sonner";
import { idbService } from "@/lib/idbService";

interface BreathingExerciseProps {
  exercise: {
    id: number;
    title: string;
    description: string;
  };
  onClose: () => void;
}

// Define breathing phase types
type BreathingPhase = "inhale" | "hold" | "exhale" | "rest";

// Define breathing pattern based on exercise type
const getBreathingPattern = (exerciseId: number) => {
  switch (exerciseId) {
    case 1: // 4-7-8 Breathing
      return {
        inhale: 4,
        hold: 7,
        exhale: 8,
        rest: 0,
        cycles: 4 // Default 4 cycles
      };
    case 2: // Balanced Breathing
      return {
        inhale: 5,
        hold: 0,
        exhale: 5,
        rest: 0,
        cycles: 6 // Default 6 cycles
      };
    case 3: // Quick Relaxation
      return {
        inhale: 4,
        hold: 0,
        exhale: 6,
        rest: 0,
        cycles: 5 // Default 5 cycles
      };
    default:
      return {
        inhale: 4,
        hold: 0,
        exhale: 6,
        rest: 0,
        cycles: 5
      };
  }
};

export default function BreathingExercise({ exercise, onClose }: BreathingExerciseProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<BreathingPhase>("inhale");
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [currentCycle, setCurrentCycle] = useState(1);
  const [totalTimeElapsed, setTotalTimeElapsed] = useState(0);
  const timerRef = useRef<number | null>(null);
  
  // Get breathing pattern for current exercise
  const pattern = getBreathingPattern(exercise.id);
  
  // Get total duration of current phase (seconds)
  const getCurrentPhaseDuration = () => {
    switch (currentPhase) {
      case "inhale": return pattern.inhale;
      case "hold": return pattern.hold;
      case "exhale": return pattern.exhale;
      case "rest": return pattern.rest;
      default: return 0;
    }
  };
  
  // Get current phase text
  const getPhaseText = () => {
    switch (currentPhase) {
      case "inhale": return "Inhale";
      case "hold": return "Hold";
      case "exhale": return "Exhale";
      case "rest": return "Rest";
      default: return "";
    }
  };
  
  // Get animation ratio for current phase
  const getPhaseScale = () => {
    switch (currentPhase) {
      case "inhale": return 1 + (phaseProgress / 100) * 0.2;
      case "hold": return 1.2;
      case "exhale": return 1.2 - (phaseProgress / 100) * 0.2;
      case "rest": return 1;
      default: return 1;
    }
  };
  
  // Handle play/pause
  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };
  
  // Handle skip (end early)
  const handleSkip = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Calculate actual practice time
    const practiceTimeInMinutes = Math.round(totalTimeElapsed / 60);
    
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
        type: 'breathing',
        courseId: exercise.id,
        courseName: exercise.title
      });
      
      toast.success(`Congratulations on completing ${practiceTimeInMinutes} minutes of breathing exercise!`);
      onClose();
    } catch (error) {
        console.error("Failed to save practice record:", error);
        toast.error("Failed to save practice record, please try again");
      }
  };
  
  // Go to next breathing phase
  const goToNextPhase = () => {
    const phases: BreathingPhase[] = [];
    
    // Build phase sequence based on breathing pattern
    if (pattern.inhale > 0) phases.push("inhale");
    if (pattern.hold > 0) phases.push("hold");
    if (pattern.exhale > 0) phases.push("exhale");
    if (pattern.rest > 0) phases.push("rest");
    
    // Find current phase index
    const currentIndex = phases.indexOf(currentPhase);
    
    if (currentIndex === phases.length - 1) {
      // If it's the last phase, check if all cycles are completed
      if (currentCycle >= pattern.cycles) {
        // All cycles completed, end exercise
        handleSkip();
        return;
      } else {
        // Go to next cycle
        setCurrentCycle(prev => prev + 1);
        setCurrentPhase(phases[0]);
      }
    } else {
      // Go to next phase
      setCurrentPhase(phases[currentIndex + 1]);
    }
    
    // Reset phase progress
    setPhaseProgress(0);
  };
  
  // Timer logic
  useEffect(() => {
    if (isPlaying) {
      const phaseDuration = getCurrentPhaseDuration();
      
      if (phaseDuration > 0) {
        const intervalTime = 100; // Update every 100 milliseconds
        const steps = phaseDuration * 10; // Total steps
        
        timerRef.current = setInterval(() => {
          setPhaseProgress(prev => {
            const newProgress = prev + (100 / steps);
            
            if (newProgress >= 100) {
              // Current phase completed, move to next phase
              goToNextPhase();
              return 0;
            }
            
            return newProgress;
          });
          
          // Update total time
          setTotalTimeElapsed(prev => prev + intervalTime / 1000);
        }, intervalTime);
      } else {
        // If current phase duration is 0, directly move to next phase
        goToNextPhase();
      }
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
  }, [isPlaying, currentPhase]);
  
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
        
        {/* Exercise title */}
        <div className="p-6 text-center">
          <h2 className="text-2xl font-bold mb-2 text-slate-800 dark:text-white">{exercise.title}</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">{exercise.description}</p>
          <p className="text-sm text-slate-500 dark:text-slate-500">
            Cycle {currentCycle} / {pattern.cycles}
          </p>
        </div>
        
        {/* Breathing animation area */}
        <div className="flex justify-center items-center mb-8 px-6">
          <motion.div
            animate={{
              scale: getPhaseScale(),
              opacity: 0.8
            }}
            transition={{ duration: 0.1, ease: "easeInOut" }}
            className="relative"
          >
            {/* Outer circle */}
            <motion.div 
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{
                duration: getCurrentPhaseDuration() * 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-64 h-64 rounded-full bg-blue-100 dark:bg-blue-900/30 absolute"
            />
            
            {/* Middle circle */}
            <motion.div 
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.5, 0.8, 0.5]
              }}
              transition={{
                duration: getCurrentPhaseDuration(),
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-48 h-48 rounded-full bg-blue-300 dark:bg-blue-700/50 absolute"
            />
            
            {/* Inner circle */}
            <div className="w-32 h-32 rounded-full bg-blue-500 dark:bg-blue-500/80 flex items-center justify-center relative z-10">
              <motion.span 
                animate={{
                  scale: isPlaying ? [1, 1.1, 1] : 1
                }}
                transition={{
                  duration: isPlaying ? 2 : 0,
                  repeat: isPlaying ? Infinity : 0,
                  ease: "easeInOut"
                }}
                className="text-white font-medium text-xl"
              >
                {getPhaseText()}
              </motion.span>
            </div>
          </motion.div>
        </div>
        
        {/* Progress indicator */}
        <div className="px-6 mb-8">
          <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${phaseProgress}%` }}
              transition={{ duration: 0.1, ease: "linear" }}
              className="h-full bg-blue-500 rounded-full"
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{getPhaseText()}</span>
          <span>{Math.round(getCurrentPhaseDuration() * (1 - phaseProgress / 100))}s</span>
          </div>
        </div>
        
        {/* Control buttons */}
        <div className="flex justify-center items-center gap-8 pb-8">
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
      </motion.div>
    </div>
  );
}