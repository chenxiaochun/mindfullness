/**
 * IndexedDB service for storing and managing mindfulness app data
 */

// Define data models
export interface MeditationRecord {
  id?: number;
  date: Date;
  duration: number; // Unit: minutes
  type: string; // 'meditation' or 'breathing'
  courseId?: number;
  courseName?: string;
}

export interface StreakData {
  current: number;
  best: number;
  lastPracticeDate: Date;
}

// IndexedDB service class
class IDBService {
  private dbName = 'mindfulnessApp';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  // Initialize database
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create meditation record store
        if (!db.objectStoreNames.contains('meditationRecords')) {
          const store = db.createObjectStore('meditationRecords', { 
            keyPath: 'id',
            autoIncrement: true 
          });
          store.createIndex('date', 'date', { unique: false });
          store.createIndex('type', 'type', { unique: false });
        }

        // Create streak record store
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

  // Get database connection
  private getDB(): IDBDatabase {
    if (!this.db) {
      throw new Error('IndexedDB not initialized');
    }
    return this.db;
  }

  // Add meditation record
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

  // Get all meditation records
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

  // Get meditation records by date range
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

  // Get streak data
  async getStreakData(): Promise<StreakData> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['streakData'], 'readonly');
      const store = transaction.objectStore('streakData');
      const request = store.getAll();

      request.onsuccess = () => {
        const result = request.result as StreakData[];
        // If no data, return default values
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

  // Update streak data
  async updateStreakData(streakData: StreakData): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['streakData'], 'readwrite');
      const store = transaction.objectStore('streakData');
      
      // Clear old data first
      const clearRequest = store.clear();
      
      clearRequest.onsuccess = () => {
        // Add new data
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

  // Calculate weekly meditation statistics
  async getWeeklyStatistics(): Promise<{
    totalMinutes: number;
    daysPracticed: number;
    completionRate: number;
  }> {
    // Get start and end dates of current week
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    // Get all records for the current week
    const records = await this.getMeditationRecordsByDateRange(startOfWeek, endOfWeek);
    
    // Calculate statistics
    const totalMinutes = records.reduce((sum, record) => sum + record.duration, 0);
    
    // Calculate days practiced (deduplicated)
    const practicedDays = new Set(
      records.map(record => {
        const date = new Date(record.date);
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      })
    ).size;
    
    // Calculate completion rate (based on 7 days)
    const completionRate = Math.round((practicedDays / 7) * 100);
    
    return {
      totalMinutes,
      daysPracticed: practicedDays,
      completionRate
    };
  }

  // Get monthly statistics
  async getMonthlyStatistics(): Promise<{
    totalMinutes: number;
    practiceCount: number;
    averageMinutes: number;
  }> {
    // Get start and end dates of current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    
    // Get all records for current month
    const records = await this.getMeditationRecordsByDateRange(startOfMonth, endOfMonth);
    
    // Calculate statistics data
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

// Export singleton instance
export const idbService = new IDBService();