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

// 将持续时间字符串转换为分钟数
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
  
  // 格式化时间显示
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // 处理播放/暂停
  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };
  
  // 处理静音切换
  const toggleMute = () => {
    setIsMuted(!isMuted);
  };
  
  // 处理跳过（提前结束）
  const handleSkip = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // 计算实际练习时间
    const practiceTimeInMinutes = Math.round((totalSeconds - remainingTime) / 60);
    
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
        type: 'meditation',
        courseId: course.id,
        courseName: course.title
      });
      
      // 更新连续练习数据
      await updateStreak();
      
      toast.success(`恭喜您完成了 ${practiceTimeInMinutes} 分钟的冥想练习！`);
      onClose();
    } catch (error) {
      console.error("保存练习记录失败:", error);
      toast.error("保存练习记录失败，请重试");
    }
  };
  
  // 更新连续练习数据
  const updateStreak = async () => {
    try {
      const streakData = await idbService.getStreakData();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const lastPracticeDate = new Date(streakData.lastPracticeDate);
      lastPracticeDate.setHours(0, 0, 0, 0);
      
      // 计算日期差（以天为单位）
      const dayDiff = Math.floor((today.getTime() - lastPracticeDate.getTime()) / (1000 * 60 * 60 * 24));
      
      let newCurrentStreak = streakData.current;
      
      // 如果是连续的一天
      if (dayDiff === 1) {
        newCurrentStreak++;
      }
      // 如果是同一天（可能重复练习）
      else if (dayDiff === 0) {
        // 保持当前连续天数不变
      }
      // 如果中断了
      else {
        newCurrentStreak = 1;
      }
      
      // 更新最佳连续天数
      const newBestStreak = Math.max(newCurrentStreak, streakData.best);
      
      // 保存更新后的连续练习数据
      await idbService.updateStreakData({
        current: newCurrentStreak,
        best: newBestStreak,
        lastPracticeDate: today
      });
    } catch (error) {
      console.error("更新连续练习数据失败:", error);
    }
  };
  
  // 计时器逻辑
  useEffect(() => {
    if (isPlaying && remainingTime > 0) {
      timerRef.current = setInterval(() => {
        setRemainingTime((prevTime) => {
          if (prevTime <= 1) {
            // 计时结束
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            handleSkip(); // 自动保存记录
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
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
  }, [isPlaying, remainingTime]);
  
  // 计算进度百分比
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
        {/* 顶部关闭按钮 */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black/20 text-white rounded-full backdrop-blur-sm hover:bg-black/30 transition-colors"
        >
          <X size={20} />
        </button>
        
        {/* 背景图片 */}
        <div className="h-48 relative">
          <img 
            src={course.image} 
            alt={course.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
          
          {/* 课程信息 */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <h2 className="text-2xl font-bold mb-1">{course.title}</h2>
            <p className="text-sm text-gray-200">{course.description}</p>
          </div>
        </div>
        
        {/* 计时器和控制区域 */}
        <div className="p-6">
          {/* 进度条 */}
          <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded-full mb-8 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, ease: "linear" }}
              className="h-full bg-blue-500 rounded-full"
            />
          </div>
          
          {/* 计时器显示 */}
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
          
          {/* 控制按钮 */}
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