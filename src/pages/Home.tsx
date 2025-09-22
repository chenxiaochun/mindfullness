import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Bell, Settings, Menu, X, PlayCircle, Clock, Award, BarChart2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from "sonner";
import { useTheme } from "@/hooks/useTheme";
import { idbService } from "@/lib/idbService";
import MeditationPractice from "@/pages/MeditationPractice";
import BreathingExercise from "@/pages/BreathingExercise";

// 模拟冥想课程数据
const meditationCourses = [
  {
    id: 1,
    title: "早晨冥想",
    duration: "10分钟",
    description: "开启充满能量的一天",
    image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=Morning%20meditation%20peaceful%20sunrise%20nature&sign=b59863dfb36772de39a929244fbc3afb"
  },
  {
    id: 2,
    title: "深度放松",
    duration: "15分钟",
    description: "释放压力，舒缓身心",
    image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=Deep%20relaxation%20calm%20forest%20meditation&sign=a778f280d6777e45a0586185d129ece2"
  },
  {
    id: 3,
    title: "专注力提升",
    duration: "8分钟",
    description: "提高注意力和集中力",
    image: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=Focus%20meditation%20zen%20stone%20garden&sign=147836f7916e602a1014304b389d0795"
  }
];

// 呼吸练习数据
const breathingExercises = [
  { id: 1, title: "4-7-8呼吸", description: "4秒吸气，7秒屏息，8秒呼气" },
  { id: 2, title: "平衡呼吸", description: "5秒吸气，5秒呼气" },
  { id: 3, title: "快速放松", description: "深吸气，慢呼气" }
];

// 获取本周的日期标签
const getWeekDays = () => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const today = new Date().getDay();
  const result = [];
  
  for (let i = 0; i < 7; i++) {
    result.push(days[(today - 6 + i + 7) % 7]);
  }
  
  return result;
};

export default function MindfulnessApp() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("meditation");
  const [progress, setProgress] = useState(65);
  const [showMeditationPractice, setShowMeditationPractice] = useState(false);
  const [showBreathingExercise, setShowBreathingExercise] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(meditationCourses[0]);
  const [selectedExercise, setSelectedExercise] = useState(breathingExercises[0]);
  const [weeklyData, setWeeklyData] = useState<{name: string, minutes: number}[]>([]);
  const [stats, setStats] = useState({
    totalMinutes: 0,
    daysPracticed: 0,
    completionRate: 0,
    streak: 0,
    bestStreak: 0,
    practiceCount: 0
  });
  const { theme, toggleTheme } = useTheme();
  
  // 初始化数据
  useEffect(() => {
    loadWeeklyData();
    loadStatistics();
  }, []);
  
  // 加载本周数据
  const loadWeeklyData = async () => {
    try {
      // 获取本周的日期标签
      const weekDays = getWeekDays();
      
      // 从IndexedDB获取实际数据
      const weeklyStats = await idbService.getWeeklyStatistics();
      
      // 如果没有实际数据，使用模拟数据
      if (weeklyStats.totalMinutes === 0) {
        setWeeklyData([
          { name: '周一', minutes: 10 },
          { name: '周二', minutes: 15 },
          { name: '周三', minutes: 0 },
          { name: '周四', minutes: 20 },
          { name: '周五', minutes: 5 },
          { name: '周六', minutes: 25 },
          { name: '周日', minutes: 15 },
        ]);
        setProgress(65);
      } else {
        // 生成本周数据（这里简化处理，实际应用中需要根据日期获取每天的数据）
        const data = weekDays.map(day => ({
          name: day,
          minutes: Math.floor(Math.random() * 30) // 模拟每天的数据
        }));
        setWeeklyData(data);
        setProgress(weeklyStats.completionRate);
      }
    } catch (error) {
      console.error("加载每周数据失败:", error);
      toast.error("加载数据失败");
    }
  };
  
  // 加载统计数据
  const loadStatistics = async () => {
    try {
      // 从IndexedDB获取统计数据
      const weeklyStats = await idbService.getWeeklyStatistics();
      const monthlyStats = await idbService.getMonthlyStatistics();
      const streakData = await idbService.getStreakData();
      
      // 检查是否有实际数据，如果没有，使用模拟数据
      const hasRealData = weeklyStats.totalMinutes > 0 || monthlyStats.totalMinutes > 0;
      
      if (!hasRealData) {
        // 使用模拟数据
        setStats({
          totalMinutes: 210, // 3.5小时
          daysPracticed: 6,
          completionRate: 85,
          streak: 6,
          bestStreak: 12,
          practiceCount: 24
        });
      } else {
        // 使用实际数据
        setStats({
          totalMinutes: weeklyStats.totalMinutes,
          daysPracticed: weeklyStats.daysPracticed,
          completionRate: weeklyStats.completionRate,
          streak: streakData.current,
          bestStreak: streakData.best,
          practiceCount: monthlyStats.practiceCount
        });
      }
    } catch (error) {
      console.error("加载统计数据失败:", error);
      toast.error("加载统计数据失败");
    }
  };
  
  // 开始冥想练习
  const startMeditationPractice = (course: typeof meditationCourses[0]) => {
    setSelectedCourse(course);
    setShowMeditationPractice(true);
  };
  
  // 开始呼吸练习
  const startBreathingExercise = (exercise: typeof breathingExercises[0]) => {
    setSelectedExercise(exercise);
    setShowBreathingExercise(true);
  };
  
  // 关闭练习
  const closePractice = () => {
    setShowMeditationPractice(false);
    setShowBreathingExercise(false);
    
    // 练习结束后重新加载数据
    loadWeeklyData();
    loadStatistics();
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 text-slate-800 dark:text-slate-100">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1 className="text-xl font-semibold">正念</h1>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <motion.div
              animate={{ rotate: theme === 'dark' ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {theme === 'dark' ? (
                <i className="fa-solid fa-sun text-amber-400"></i>
              ) : (
                <i className="fa-solid fa-moon text-slate-600"></i>
              )}
            </motion.div>
          </button>
          <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <Bell size={20} />
          </button>
          <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* 侧边菜单 */}
      <motion.div 
        initial={{ x: "-100%" }}
        animate={{ x: isMenuOpen ? 0 : "-100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed inset-0 z-40 bg-white dark:bg-slate-900 w-64 shadow-lg p-4 overflow-y-auto"
      >
        <div className="flex flex-col gap-6 mt-8">
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/20">
            <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-800">
              <PlayCircle className="text-blue-600 dark:text-blue-300" size={20} />
            </div>
            <span className="font-medium">今日练习</span>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <div className="p-2 rounded-full bg-slate-100 dark:bg-slate-800">
              <Calendar className="text-slate-600 dark:text-slate-400" size={20} />
            </div>
            <span>历史记录</span>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <div className="p-2 rounded-full bg-slate-100 dark:bg-slate-800">
              <Award className="text-slate-600 dark:text-slate-400" size={20} />
            </div>
            <span>成就</span>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <div className="p-2 rounded-full bg-slate-100 dark:bg-slate-800">
              <BarChart2 className="text-slate-600 dark:text-slate-400" size={20} />
            </div>
            <span>统计</span>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <div className="p-2 rounded-full bg-slate-100 dark:bg-slate-800">
              <Settings className="text-slate-600 dark:text-slate-400" size={20} />
            </div>
            <span>设置</span>
          </div>
        </div>
      </motion.div>

      {/* 主内容区域 */}
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* 欢迎信息 */}
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">你好，今天感觉如何？</h2>
          <p className="text-slate-600 dark:text-slate-400">开始一段冥想，让心灵得到宁静</p>
        </section>

        {/* 进度卡片 */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium">本周进度</h3>
            <div className="text-sm text-slate-500 dark:text-slate-400">{stats.daysPracticed}天 / 7天</div>
          </div>
          <div className="h-6 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mb-2">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className="h-full bg-gradient-to-r from-blue-400 to-teal-400 rounded-full"
            />
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400">目标: 7天冥想</span>
            <span className="font-medium">{progress}%</span></div>
        </motion.section>

        {/* 选项卡 */}
        <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab("meditation")}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === "meditation" 
                ? "bg-blue-500 text-white shadow-sm" 
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            冥想练习
          </button>
          <button
            onClick={() => setActiveTab("breathing")}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === "breathing" 
                ? "bg-blue-500 text-white shadow-sm" 
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            呼吸练习
          </button>
          <button
            onClick={() => setActiveTab("statistics")}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === "statistics" 
                ? "bg-blue-500 text-white shadow-sm" 
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            统计数据
          </button>
        </div>

        {/* 选项卡内容 */}
        <div className="space-y-8">
          {/* 冥想练习 */}
          {activeTab === "meditation" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {meditationCourses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col"
                >
                  <div className="h-40 relative overflow-hidden">
                    <img 
                      src={course.image} 
                      alt={course.title} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <span className="bg-blue-500/90 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                        {course.duration}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-semibold text-lg mb-1">{course.title}</h3>
                    <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">{course.description}</p>
                    <button 
                      onClick={() => startMeditationPractice(course)}
                      className="mt-auto bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-800/30 text-blue-600 dark:text-blue-300 py-2 px-4 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <PlayCircle size={16} />
                      开始练习
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* 呼吸练习 */}
          {activeTab === "breathing" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex flex-col items-center mb-8">
                <motion.div 
                  animate={{ 
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ 
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="w-64 h-64 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4 relative"
                >
                  <motion.div 
                    animate={{ 
                      scale: [1, 1.2, 1],
                      opacity: [0.7, 1, 0.7]
                    }}
                    transition={{ 
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="w-48 h-48 rounded-full bg-blue-300 dark:bg-blue-700/50 absolute"
                  />
                  <p className="text-blue-700 dark:text-blue-300 font-medium z-10">吸气...</p>
                </motion.div>
                <p className="text-slate-500 dark:text-slate-400 text-center max-w-md">
                  跟随动画的节奏进行呼吸：膨胀时吸气，收缩时呼气
                </p>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {breathingExercises.map((exercise, index) => (
                  <motion.div
                    key={exercise.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium text-lg">{exercise.title}</h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">{exercise.description}</p>
                      </div>
                      <button 
                        onClick={() => startBreathingExercise(exercise)}
                        className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition-colors"
                      >
                        <PlayCircle size={20} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 统计数据 */}
          {activeTab === "statistics" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center gap-2 text-blue-500 mb-2">
                    <Clock size={18} />
                    <h4 className="font-medium">总时长</h4>
                  </div>
                  <p className="text-2xl font-semibold">{Math.round(stats.totalMinutes / 60)}小时{stats.totalMinutes % 60}分钟</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">本周</p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center gap-2 text-green-500 mb-2">
                    <Calendar size={18} />
                    <h4 className="font-medium">连续天数</h4>
                  </div>
                  <p className="text-2xl font-semibold">{stats.streak}天</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">个人最佳: {stats.bestStreak}天</p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center gap-2 text-amber-500 mb-2">
                    <Award size={18} />
                    <h4 className="font-medium">完成次数</h4>
                  </div>
                  <p className="text-2xl font-semibold">{stats.practiceCount}次</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">本月</p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h4 className="font-medium mb-4">本周冥想时间</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8' }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8' }}
                        unit="m"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="minutes" 
                        stroke="#3b82f6" 
                        strokeWidth={3}
                        dot={{ stroke: '#3b82f6', strokeWidth: 2, r: 4, fill: 'white' }}
                        activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2, fill: 'white' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* 页脚 */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-4 px-6">
        <div className="container mx-auto max-w-4xl flex justify-between items-center text-sm text-slate-500 dark:text-slate-400">
          <div>© 2025 正念应用</div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">隐私政策</a>
            <a href="#" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">使用条款</a>
            <a href="#" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">帮助中心</a>
          </div>
        </div>
      </footer>
      
      {/* 冥想练习模态框 */}
      {showMeditationPractice && (
        <MeditationPractice 
          course={selectedCourse} 
          onClose={closePractice} 
        />
      )}
      
      {/* 呼吸练习模态框 */}
      {showBreathingExercise && (
        <BreathingExercise 
          exercise={selectedExercise} 
          onClose={closePractice} 
        />
      )}
    </div>
  );
}