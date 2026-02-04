// 错误处理和重试机制工具

/**
 * 指数退避重试机制
 * @param operation 要执行的操作
 * @param maxRetries 最大重试次数
 * @param baseDelay 基础延迟时间(ms)
 * @returns Promise<T>
 */
export const retryWithBackoff = async <T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> => {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries - 1) {
        throw error; // 最后一次尝试失败，抛出错误
      }
      
      const delay = baseDelay * Math.pow(2, attempt); // 指数退避
      console.warn(`Attempt ${attempt + 1} failed, retrying in ${delay}ms`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
};

/**
 * 网络错误分类
 */
export enum ErrorType {
  NETWORK = 'network',
  SERVER = 'server',
  AUTH = 'auth',
  VALIDATION = 'validation',
  TIMEOUT = 'timeout',
  UNKNOWN = 'unknown'
}

/**
 * 错误分类器
 */
export const classifyError = (error: any): ErrorType => {
  if (!error) return ErrorType.UNKNOWN;
  
  if (error.name === 'AbortError' || error.code === 'ECONNABORTED') {
    return ErrorType.TIMEOUT;
  }
  
  if (error.name === 'NetworkError' || !navigator.onLine) {
    return ErrorType.NETWORK;
  }
  
  if (error.status >= 400 && error.status < 500) {
    if (error.status === 401 || error.status === 403) {
      return ErrorType.AUTH;
    }
    return ErrorType.VALIDATION;
  }
  
  if (error.status >= 500) {
    return ErrorType.SERVER;
  }
  
  return ErrorType.UNKNOWN;
};

/**
 * 智能错误处理策略
 */
export const handleError = (error: any, context: string = '') => {
  const errorType = classifyError(error);
  
  console.error(`Error in ${context}:`, error);
  
  switch (errorType) {
    case ErrorType.NETWORK:
      return {
        message: '网络连接失败，请检查网络连接',
        shouldRetry: true,
        fallbackToLocal: true
      };
    
    case ErrorType.AUTH:
      return {
        message: '认证失败，请重新登录',
        shouldRetry: false,
        fallbackToLocal: false
      };
    
    case ErrorType.SERVER:
      return {
        message: '服务器暂时不可用，请稍后重试',
        shouldRetry: true,
        fallbackToLocal: true
      };
    
    case ErrorType.TIMEOUT:
      return {
        message: '请求超时，请检查网络连接',
        shouldRetry: true,
        fallbackToLocal: true
      };
    
    default:
      return {
        message: '发生未知错误',
        shouldRetry: false,
        fallbackToLocal: true
      };
  }
};

/**
 * 缓存管理工具
 */
export class CacheManager {
  private static readonly CACHE_PREFIX = 'ielts-app-cache-';
  private static readonly DEFAULT_TTL = 24 * 60 * 60 * 1000; // 24小时

  static set(key: string, data: any, ttl: number = this.DEFAULT_TTL) {
    try {
      const cacheData = {
        data,
        timestamp: Date.now(),
        ttl
      };
      localStorage.setItem(this.CACHE_PREFIX + key, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Failed to set cache:', error);
    }
  }

  static get<T>(key: string): T | null {
    try {
      const cached = localStorage.getItem(this.CACHE_PREFIX + key);
      if (!cached) return null;
      
      const { data, timestamp, ttl } = JSON.parse(cached);
      
      // 检查是否过期
      if (Date.now() - timestamp > ttl) {
        this.remove(key);
        return null;
      }
      
      return data;
    } catch (error) {
      console.warn('Failed to get cache:', error);
      this.remove(key);
      return null;
    }
  }

  static remove(key: string) {
    try {
      localStorage.removeItem(this.CACHE_PREFIX + key);
    } catch (error) {
      console.warn('Failed to remove cache:', error);
    }
  }

  static clearExpired() {
    try {
      const keys = Object.keys(localStorage).filter(key => 
        key.startsWith(this.CACHE_PREFIX)
      );
      
      keys.forEach(key => {
        const cached = localStorage.getItem(key);
        if (cached) {
          const { timestamp, ttl } = JSON.parse(cached);
          if (Date.now() - timestamp > ttl) {
            localStorage.removeItem(key);
          }
        }
      });
    } catch (error) {
      console.warn('Failed to clear expired cache:', error);
    }
  }
}

/**
 * 连接状态监控
 */
export class ConnectionMonitor {
  private static instance: ConnectionMonitor;
  private listeners: ((connected: boolean) => void)[] = [];
  private isOnline = navigator.onLine;

  private constructor() {
    window.addEventListener('online', this.handleOnline.bind(this));
    window.addEventListener('offline', this.handleOffline.bind(this));
  }

  static getInstance(): ConnectionMonitor {
    if (!ConnectionMonitor.instance) {
      ConnectionMonitor.instance = new ConnectionMonitor();
    }
    return ConnectionMonitor.instance;
  }

  private handleOnline() {
    this.isOnline = true;
    this.notifyListeners(true);
  }

  private handleOffline() {
    this.isOnline = false;
    this.notifyListeners(false);
  }

  private notifyListeners(connected: boolean) {
    this.listeners.forEach(listener => listener(connected));
  }

  subscribe(listener: (connected: boolean) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  getStatus(): boolean {
    return this.isOnline;
  }
}

/**
 * 智能数据加载器
 */
export const smartDataLoader = async <T>(
  remoteOperation: () => Promise<T>,
  localOperation: () => T | null,
  cacheKey: string,
  context: string = ''
): Promise<T> => {
  try {
    // 首先尝试远程操作
    const data = await retryWithBackoff(remoteOperation);
    
    // 成功则缓存数据
    CacheManager.set(cacheKey, data);
    
    return data;
  } catch (error) {
    const errorInfo = handleError(error, context);
    
    // 如果应该回退到本地数据
    if (errorInfo.fallbackToLocal) {
      const localData = localOperation();
      if (localData) {
        console.warn(`Using local data for ${context}`);
        return localData;
      }
    }
    
    // 如果应该重试但无法回退，抛出错误
    if (errorInfo.shouldRetry) {
      throw error;
    }
    
    // 其他情况抛出包装后的错误
    throw new Error(`${errorInfo.message} (${context})`);
  }
};