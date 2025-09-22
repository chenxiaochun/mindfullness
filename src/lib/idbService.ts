/**
 * IndexedDB服务，用于存储和管理正念应用的数据
 */

// 定义数据模型
export interface MeditationRecord {
  id?: number;
  date: Date;
  duration: number; // 单位：分钟
  type: string; // 'meditation' 或 'breathing'
  courseId?: number;
  courseName?: string;
}

export interface StreakData {
  current: number;
  best: number;
  lastPracticeDate: Date;
}

// IndexedDB服务类
class IDBService {
  private dbName = 'mindfulnessApp';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  // 初始化数据库
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // 创建冥想记录存储
        if (!db.objectStoreNames.contains('meditationRecords')) {
          const store = db.createObjectStore('meditationRecords', { 
            keyPath: 'id',
            autoIncrement: true 
          });
          store.createIndex('date', 'date', { unique: false });
          store.createIndex('type', 'type', { unique: false });
        }

        // 创建连续练习记录存储
        if (!db.objectStoreNames.contains('streakData')) {
          const store = db.createObjectStore('streakData', { 
            keyPath: 'id',
            autoIncrement: true 
          });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve();
      };

      request.onerror = (event) => {
        reject((event.target as IDBOpenDBRequest).error);
      };
    });
  }

  // 获取数据库连接
  private getDB(): IDBDatabase {
    if (!this.db) {
      throw new Error('IndexedDB not initialized');
    }
    return this.db;
  }

  // 添加冥想记录
  async addMeditationRecord(record: Omit<MeditationRecord, 'id'>): Promise<number> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['meditationRecords'], 'readwrite');
      const store = transaction.objectStore('meditationRecords');
      const request = store.add(record);

      request.onsuccess = () => {
        resolve(request.result as number);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  // 获取所有冥想记录
  async getAllMeditationRecords(): Promise<MeditationRecord[]> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['meditationRecords'], 'readonly');
      const store = transaction.objectStore('meditationRecords');
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  // 获取指定日期范围的冥想记录
  async getMeditationRecordsByDateRange(startDate: Date, endDate: Date): Promise<MeditationRecord[]> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['meditationRecords'], 'readonly');
      const store = transaction.objectStore('meditationRecords');
      const index = store.index('date');
      const request = index.getAll(IDBKeyRange.bound(startDate, endDate));

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  // 获取连续练习数据
  async getStreakData(): Promise<StreakData> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['streakData'], 'readonly');
      const store = transaction.objectStore('streakData');
      const request = store.getAll();

      request.onsuccess = () => {
        const result = request.result as StreakData[];
        // 如果没有数据，返回默认值
        if (result.length === 0) {
          resolve({
            current: 0,
            best: 0,
            lastPracticeDate: new Date(0)
          });
        } else {
          resolve(result[0]);
        }
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  // 更新连续练习数据
  async updateStreakData(streakData: StreakData): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['streakData'], 'readwrite');
      const store = transaction.objectStore('streakData');
      
      // 先清空旧数据
      const clearRequest = store.clear();
      
      clearRequest.onsuccess = () => {
        // 添加新数据
        const addRequest = store.add(streakData);
        
        addRequest.onsuccess = () => {
          resolve();
        };
        
        addRequest.onerror = () => {
          reject(addRequest.error);
        };
      };
      
      clearRequest.onerror = () => {
        reject(clearRequest.error);
      };
    });
  }

  // 计算本周的冥想统计
  async getWeeklyStatistics(): Promise<{
    totalMinutes: number;
    daysPracticed: number;
    completionRate: number;
  }> {
    // 获取本周的开始和结束日期
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    // 获取本周的所有记录
    const records = await this.getMeditationRecordsByDateRange(startOfWeek, endOfWeek);
    
    // 计算统计数据
    const totalMinutes = records.reduce((sum, record) => sum + record.duration, 0);
    
    // 计算练习的天数（去重）
    const practicedDays = new Set(
      records.map(record => {
        const date = new Date(record.date);
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      })
    ).size;
    
    // 计算完成率（基于7天）
    const completionRate = Math.round((practicedDays / 7) * 100);
    
    return {
      totalMinutes,
      daysPracticed: practicedDays,
      completionRate
    };
  }

  // 获取月度统计
  async getMonthlyStatistics(): Promise<{
    totalMinutes: number;
    practiceCount: number;
    averageMinutes: number;
  }> {
    // 获取本月的开始和结束日期
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    
    // 获取本月的所有记录
    const records = await this.getMeditationRecordsByDateRange(startOfMonth, endOfMonth);
    
    // 计算统计数据
    const totalMinutes = records.reduce((sum, record) => sum + record.duration, 0);
    const practiceCount = records.length;
    const averageMinutes = practiceCount > 0 ? Math.round(totalMinutes / practiceCount) : 0;
    
    return {
      totalMinutes,
      practiceCount,
      averageMinutes
    };
  }
}

// 导出单例实例
export const idbService = new IDBService();