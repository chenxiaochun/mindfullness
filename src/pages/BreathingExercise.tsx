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

// 定义呼吸阶段类型
type BreathingPhase = "inhale" | "hold" | "exhale" | "rest";

// 根据练习类型定义呼吸模式
const getBreathingPattern = (exerciseId: number) => {
  switch (exerciseId) {
    case 1: // 4-7-8呼吸
      return {
        inhale: 4,
        hold: 7,
        exhale: 8,
        rest: 0,
        cycles: 4 // 默认4个循环
      };
    case 2: // 平衡呼吸
      return {
        inhale: 5,
        hold: 0,
        exhale: 5,
        rest: 0,
        cycles: 6 // 默认6个循环
      };
    case 3: // 快速放松
      return {
        inhale: 4,
        hold: 0,
        exhale: 6,
        rest: 0,
        cycles: 5 // 默认5个循环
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
  
  // 获取当前练习的呼吸模式
  const pattern = getBreathingPattern(exercise.id);
  
  // 获取当前阶段的总时长（秒）
  const getCurrentPhaseDuration = () => {
    switch (currentPhase) {
      case "inhale": return pattern.inhale;
      case "hold": return pattern.hold;
      case "exhale": return pattern.exhale;
      case "rest": return pattern.rest;
      default: return 0;
    }
  };
  
  // 获取当前阶段的文本
  const getPhaseText = () => {
    switch (currentPhase) {
      case "inhale": return "吸气";
      case "hold": return "屏息";
      case "exhale": return "呼气";
      case "rest": return "休息";
      default: return "";
    }
  };
  
  // 获取当前阶段的动画比例
  const getPhaseScale = () => {
    switch (currentPhase) {
      case "inhale": return 1 + (phaseProgress / 100) * 0.2;
      case "hold": return 1.2;
      case "exhale": return 1.2 - (phaseProgress / 100) * 0.2;
      case "rest": return 1;
      default: return 1;
    }
  };
  
  // 处理播放/暂停
  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };
  
  // 处理跳过（提前结束）
  const handleSkip = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // 计算实际练习时间
    const practiceTimeInMinutes = Math.round(totalTimeElapsed / 60);
    
    // 如果练习时间太短，不保存记录
    if (practiceTimeInMinutes < 1) {
      toast.info("练习时间太短，未保存记录");
      onClose();
      return;
    }
    
    try {
      // 保存练习记录
      await idbService.addMeditationRecord({
        date: new Date(),
        duration: practiceTimeInMinutes,
        type: 'breathing',
        courseId: exercise.id,
        courseName: exercise.title
      });
      
      toast.success(`恭喜您完成了 ${practiceTimeInMinutes} 分钟的呼吸练习！`);
      onClose();
    } catch (error) {
      console.error("保存练习记录失败:", error);
      toast.error("保存练习记录失败，请重试");
    }
  };
  
  // 进入下一个呼吸阶段
  const goToNextPhase = () => {
    const phases: BreathingPhase[] = [];
    
    // 根据呼吸模式构建阶段序列
    if (pattern.inhale > 0) phases.push("inhale");
    if (pattern.hold > 0) phases.push("hold");
    if (pattern.exhale > 0) phases.push("exhale");
    if (pattern.rest > 0) phases.push("rest");
    
    // 找到当前阶段的索引
    const currentIndex = phases.indexOf(currentPhase);
    
    if (currentIndex === phases.length - 1) {
      // 如果是最后一个阶段，检查是否完成了所有循环
      if (currentCycle >= pattern.cycles) {
        // 完成所有循环，结束练习
        handleSkip();
        return;
      } else {
        // 进入下一个循环
        setCurrentCycle(prev => prev + 1);
        setCurrentPhase(phases[0]);
      }
    } else {
      // 进入下一个阶段
      setCurrentPhase(phases[currentIndex + 1]);
    }
    
    // 重置阶段进度
    setPhaseProgress(0);
  };
  
  // 计时器逻辑
  useEffect(() => {
    if (isPlaying) {
      const phaseDuration = getCurrentPhaseDuration();
      
      if (phaseDuration > 0) {
        const intervalTime = 100; // 每100毫秒更新一次
        const steps = phaseDuration * 10; // 总步数
        
        timerRef.current = setInterval(() => {
          setPhaseProgress(prev => {
            const newProgress = prev + (100 / steps);
            
            if (newProgress >= 100) {
              // 当前阶段完成，进入下一个阶段
              goToNextPhase();
              return 0;
            }
            
            return newProgress;
          });
          
          // 更新总时间
          setTotalTimeElapsed(prev => prev + intervalTime / 1000);
        }, intervalTime);
      } else {
        // 如果当前阶段时长为0，直接进入下一个阶段
        goToNextPhase();
      }
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // 清理函数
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
        {/* 顶部关闭按钮 */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black/20 text-white rounded-full backdrop-blur-sm hover:bg-black/30 transition-colors"
        >
          <X size={20} />
        </button>
        
        {/* 练习标题 */}
        <div className="p-6 text-center">
          <h2 className="text-2xl font-bold mb-2 text-slate-800 dark:text-white">{exercise.title}</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">{exercise.description}</p>
          <p className="text-sm text-slate-500 dark:text-slate-500">
            循环 {currentCycle} / {pattern.cycles}
          </p>
        </div>
        
        {/* 呼吸动画区域 */}
        <div className="flex justify-center items-center mb-8 px-6">
          <motion.div
            animate={{
              scale: getPhaseScale(),
              opacity: 0.8
            }}
            transition={{ duration: 0.1, ease: "easeInOut" }}
            className="relative"
          >
            {/* 外环 */}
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
            
            {/* 中环 */}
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
            
            {/* 内环 */}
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
        
        {/* 进度指示器 */}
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
            <span>{Math.round(getCurrentPhaseDuration() * (1 - phaseProgress / 100))}秒</span>
          </div>
        </div>
        
        {/* 控制按钮 */}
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