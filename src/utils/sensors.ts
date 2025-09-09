import { Accelerometer, Gyroscope } from 'expo-sensors';
import { Subscription } from 'expo-sensors/build/Pedometer';

export interface AccelerometerData {
  x: number;
  y: number;
  z: number;
}

export interface GyroscopeData {
  x: number;
  y: number;
  z: number;
}

export interface SensorCallbacks {
  onAccelerometerChange?: (data: AccelerometerData) => void;
  onGyroscopeChange?: (data: GyroscopeData) => void;
  onShake?: () => void;
  onTilt?: (direction: 'left' | 'right' | 'forward' | 'backward') => void;
}

class SensorManager {
  private accelerometerSubscription: Subscription | null = null;
  private gyroscopeSubscription: Subscription | null = null;
  private callbacks: SensorCallbacks = {};
  private lastAcceleration: AccelerometerData = { x: 0, y: 0, z: 0 };
  private shakeThreshold = 15;
  private tiltThreshold = 0.3;
  private isShaking = false;
  private shakeTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.setUpdateInterval();
  }

  private setUpdateInterval() {
    // 设置传感器更新频率为60fps
    Accelerometer.setUpdateInterval(16);
    Gyroscope.setUpdateInterval(16);
  }

  public async isAvailable(): Promise<{ accelerometer: boolean; gyroscope: boolean }> {
    const accelerometerAvailable = await Accelerometer.isAvailableAsync();
    const gyroscopeAvailable = await Gyroscope.isAvailableAsync();
    
    return {
      accelerometer: accelerometerAvailable,
      gyroscope: gyroscopeAvailable,
    };
  }

  public setCallbacks(callbacks: SensorCallbacks) {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  public startAccelerometer() {
    if (this.accelerometerSubscription) {
      return;
    }

    this.accelerometerSubscription = Accelerometer.addListener((accelerometerData) => {
      const { x, y, z } = accelerometerData;
      
      // 调用加速度计回调
      if (this.callbacks.onAccelerometerChange) {
        this.callbacks.onAccelerometerChange({ x, y, z });
      }

      // 检测摇晃
      this.detectShake({ x, y, z });

      // 检测倾斜
      this.detectTilt({ x, y, z });

      this.lastAcceleration = { x, y, z };
    });
  }

  public startGyroscope() {
    if (this.gyroscopeSubscription) {
      return;
    }

    this.gyroscopeSubscription = Gyroscope.addListener((gyroscopeData) => {
      const { x, y, z } = gyroscopeData;
      
      if (this.callbacks.onGyroscopeChange) {
        this.callbacks.onGyroscopeChange({ x, y, z });
      }
    });
  }

  private detectShake(currentAcceleration: AccelerometerData) {
    const deltaX = Math.abs(currentAcceleration.x - this.lastAcceleration.x);
    const deltaY = Math.abs(currentAcceleration.y - this.lastAcceleration.y);
    const deltaZ = Math.abs(currentAcceleration.z - this.lastAcceleration.z);
    
    const acceleration = deltaX + deltaY + deltaZ;
    
    if (acceleration > this.shakeThreshold && !this.isShaking) {
      this.isShaking = true;
      
      if (this.callbacks.onShake) {
        this.callbacks.onShake();
      }
      
      // 防止连续触发摇晃事件
      if (this.shakeTimeout) {
        clearTimeout(this.shakeTimeout);
      }
      
      this.shakeTimeout = setTimeout(() => {
        this.isShaking = false;
      }, 1000);
    }
  }

  private detectTilt(acceleration: AccelerometerData) {
    const { x, y } = acceleration;
    
    if (Math.abs(x) > this.tiltThreshold || Math.abs(y) > this.tiltThreshold) {
      let direction: 'left' | 'right' | 'forward' | 'backward';
      
      if (Math.abs(x) > Math.abs(y)) {
        direction = x > 0 ? 'right' : 'left';
      } else {
        direction = y > 0 ? 'forward' : 'backward';
      }
      
      if (this.callbacks.onTilt) {
        this.callbacks.onTilt(direction);
      }
    }
  }

  public stopAccelerometer() {
    if (this.accelerometerSubscription) {
      this.accelerometerSubscription.remove();
      this.accelerometerSubscription = null;
    }
  }

  public stopGyroscope() {
    if (this.gyroscopeSubscription) {
      this.gyroscopeSubscription.remove();
      this.gyroscopeSubscription = null;
    }
  }

  public stopAll() {
    this.stopAccelerometer();
    this.stopGyroscope();
    
    if (this.shakeTimeout) {
      clearTimeout(this.shakeTimeout);
      this.shakeTimeout = null;
    }
  }

  public setShakeThreshold(threshold: number) {
    this.shakeThreshold = threshold;
  }

  public setTiltThreshold(threshold: number) {
    this.tiltThreshold = threshold;
  }
}

// 创建单例实例
export const sensorManager = new SensorManager();

// 手势交互工具函数
export const gestureUtils = {
  // 计算两点之间的距离
  getDistance: (point1: { x: number; y: number }, point2: { x: number; y: number }): number => {
    return Math.sqrt(Math.pow(point2.x - point1.x, 2) + Math.pow(point2.y - point1.y, 2));
  },

  // 计算角度
  getAngle: (point1: { x: number; y: number }, point2: { x: number; y: number }): number => {
    return Math.atan2(point2.y - point1.y, point2.x - point1.x) * 180 / Math.PI;
  },

  // 判断是否为水平滑动
  isHorizontalSwipe: (startPoint: { x: number; y: number }, endPoint: { x: number; y: number }, threshold: number = 50): boolean => {
    const deltaX = Math.abs(endPoint.x - startPoint.x);
    const deltaY = Math.abs(endPoint.y - startPoint.y);
    return deltaX > threshold && deltaX > deltaY * 2;
  },

  // 判断是否为垂直滑动
  isVerticalSwipe: (startPoint: { x: number; y: number }, endPoint: { x: number; y: number }, threshold: number = 50): boolean => {
    const deltaX = Math.abs(endPoint.x - startPoint.x);
    const deltaY = Math.abs(endPoint.y - startPoint.y);
    return deltaY > threshold && deltaY > deltaX * 2;
  },

  // 获取滑动方向
  getSwipeDirection: (startPoint: { x: number; y: number }, endPoint: { x: number; y: number }): 'up' | 'down' | 'left' | 'right' | null => {
    const deltaX = endPoint.x - startPoint.x;
    const deltaY = endPoint.y - startPoint.y;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      return deltaX > 0 ? 'right' : 'left';
    } else if (Math.abs(deltaY) > 30) {
      return deltaY > 0 ? 'down' : 'up';
    }
    
    return null;
  },

  // 检测双击
  detectDoubleTap: (() => {
    let lastTapTime = 0;
    const doubleTapDelay = 300;
    
    return (): boolean => {
      const now = Date.now();
      const timeDiff = now - lastTapTime;
      lastTapTime = now;
      
      return timeDiff < doubleTapDelay;
    };
  })(),

  // 检测长按
  detectLongPress: (callback: () => void, delay: number = 500): (() => void) => {
    let timeout: NodeJS.Timeout;
    
    const start = () => {
      timeout = setTimeout(callback, delay);
    };
    
    const cancel = () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
    
    return cancel;
  },
};

// 重力感应交互效果
export const gravityEffects = {
  // 根据重力感应调整元素位置
  applyGravityOffset: (acceleration: AccelerometerData, sensitivity: number = 1): { x: number; y: number } => {
    return {
      x: acceleration.x * sensitivity * 10,
      y: acceleration.y * sensitivity * 10,
    };
  },

  // 根据重力感应调整透明度
  applyGravityOpacity: (acceleration: AccelerometerData, baseOpacity: number = 1): number => {
    const intensity = Math.sqrt(acceleration.x ** 2 + acceleration.y ** 2 + acceleration.z ** 2);
    return Math.max(0.1, Math.min(1, baseOpacity - intensity * 0.1));
  },

  // 根据重力感应调整缩放
  applyGravityScale: (acceleration: AccelerometerData, baseScale: number = 1, sensitivity: number = 0.1): number => {
    const intensity = Math.sqrt(acceleration.x ** 2 + acceleration.y ** 2 + acceleration.z ** 2);
    return Math.max(0.5, Math.min(2, baseScale + intensity * sensitivity));
  },

  // 根据重力感应调整旋转
  applyGravityRotation: (acceleration: AccelerometerData, sensitivity: number = 1): number => {
    return Math.atan2(acceleration.y, acceleration.x) * (180 / Math.PI) * sensitivity;
  },
};