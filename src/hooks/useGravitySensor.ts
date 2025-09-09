import { useEffect, useState, useCallback, useRef } from 'react';
import { useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { sensorManager, AccelerometerData, GyroscopeData, gravityEffects } from '../utils/sensors';

export interface GravitySensorConfig {
  enabled?: boolean;
  sensitivity?: number;
  updateInterval?: number;
  enableShake?: boolean;
  enableTilt?: boolean;
  shakeThreshold?: number;
  tiltThreshold?: number;
}

export interface GravitySensorData {
  acceleration: AccelerometerData;
  gyroscope: GyroscopeData;
  isShaking: boolean;
  tiltDirection: 'left' | 'right' | 'forward' | 'backward' | null;
  gravityOffset: { x: number; y: number };
  gravityRotation: number;
  gravityScale: number;
  gravityOpacity: number;
}

export const useGravitySensor = (config: GravitySensorConfig = {}) => {
  const {
    enabled = true,
    sensitivity = 1,
    enableShake = true,
    enableTilt = true,
    shakeThreshold = 15,
    tiltThreshold = 0.3,
  } = config;

  const [sensorData, setSensorData] = useState<GravitySensorData>({
    acceleration: { x: 0, y: 0, z: 0 },
    gyroscope: { x: 0, y: 0, z: 0 },
    isShaking: false,
    tiltDirection: null,
    gravityOffset: { x: 0, y: 0 },
    gravityRotation: 0,
    gravityScale: 1,
    gravityOpacity: 1,
  });

  const [isAvailable, setIsAvailable] = useState({
    accelerometer: false,
    gyroscope: false,
  });

  // 动画值
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  // 防抖处理
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  // 检查传感器可用性
  useEffect(() => {
    const checkAvailability = async () => {
      const availability = await sensorManager.isAvailable();
      setIsAvailable(availability);
    };

    checkAvailability();
  }, []);

  // 更新传感器数据
  const updateSensorData = useCallback((newData: Partial<GravitySensorData>) => {
    setSensorData(prev => ({ ...prev, ...newData }));
  }, []);

  // 处理加速度计数据
  const handleAccelerometerChange = useCallback((acceleration: AccelerometerData) => {
    const gravityOffset = gravityEffects.applyGravityOffset(acceleration, sensitivity);
    const gravityRotation = gravityEffects.applyGravityRotation(acceleration, sensitivity * 0.5);
    const gravityScale = gravityEffects.applyGravityScale(acceleration, 1, sensitivity * 0.1);
    const gravityOpacity = gravityEffects.applyGravityOpacity(acceleration, 1);

    // 更新动画值
    offsetX.value = withSpring(gravityOffset.x, {
      damping: 15,
      stiffness: 150,
    });
    offsetY.value = withSpring(gravityOffset.y, {
      damping: 15,
      stiffness: 150,
    });
    rotation.value = withSpring(gravityRotation, {
      damping: 20,
      stiffness: 100,
    });
    scale.value = withSpring(gravityScale, {
      damping: 10,
      stiffness: 200,
    });
    opacity.value = withTiming(gravityOpacity, {
      duration: 200,
    });

    // 防抖更新状态
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      updateSensorData({
        acceleration,
        gravityOffset,
        gravityRotation,
        gravityScale,
        gravityOpacity,
      });
    }, 16); // 60fps
  }, [sensitivity, updateSensorData, offsetX, offsetY, rotation, scale, opacity]);

  // 处理陀螺仪数据
  const handleGyroscopeChange = useCallback((gyroscope: GyroscopeData) => {
    updateSensorData({ gyroscope });
  }, [updateSensorData]);

  // 处理摇晃事件
  const handleShake = useCallback(() => {
    updateSensorData({ isShaking: true });
    
    // 摇晃动画效果
    scale.value = withSpring(1.2, {
      damping: 8,
      stiffness: 300,
    }, () => {
      scale.value = withSpring(1, {
        damping: 10,
        stiffness: 200,
      });
    });

    // 重置摇晃状态
    setTimeout(() => {
      updateSensorData({ isShaking: false });
    }, 1000);
  }, [updateSensorData, scale]);

  // 处理倾斜事件
  const handleTilt = useCallback((direction: 'left' | 'right' | 'forward' | 'backward') => {
    updateSensorData({ tiltDirection: direction });
    
    // 倾斜动画效果
    const tiltRotation = {
      left: -10,
      right: 10,
      forward: 0,
      backward: 0,
    }[direction];

    rotation.value = withSpring(tiltRotation, {
      damping: 15,
      stiffness: 150,
    });

    // 重置倾斜状态
    setTimeout(() => {
      updateSensorData({ tiltDirection: null });
      rotation.value = withSpring(0, {
        damping: 15,
        stiffness: 150,
      });
    }, 2000);
  }, [updateSensorData, rotation]);

  // 启动传感器
  useEffect(() => {
    if (!enabled || !isAvailable.accelerometer) {
      return;
    }

    // 设置阈值
    sensorManager.setShakeThreshold(shakeThreshold);
    sensorManager.setTiltThreshold(tiltThreshold);

    // 设置回调
    sensorManager.setCallbacks({
      onAccelerometerChange: handleAccelerometerChange,
      onGyroscopeChange: isAvailable.gyroscope ? handleGyroscopeChange : undefined,
      onShake: enableShake ? handleShake : undefined,
      onTilt: enableTilt ? handleTilt : undefined,
    });

    // 启动传感器
    sensorManager.startAccelerometer();
    if (isAvailable.gyroscope) {
      sensorManager.startGyroscope();
    }

    return () => {
      sensorManager.stopAll();
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [
    enabled,
    isAvailable,
    shakeThreshold,
    tiltThreshold,
    enableShake,
    enableTilt,
    handleAccelerometerChange,
    handleGyroscopeChange,
    handleShake,
    handleTilt,
  ]);

  // 手动重置传感器
  const resetSensor = useCallback(() => {
    offsetX.value = withSpring(0);
    offsetY.value = withSpring(0);
    rotation.value = withSpring(0);
    scale.value = withSpring(1);
    opacity.value = withTiming(1);

    setSensorData({
      acceleration: { x: 0, y: 0, z: 0 },
      gyroscope: { x: 0, y: 0, z: 0 },
      isShaking: false,
      tiltDirection: null,
      gravityOffset: { x: 0, y: 0 },
      gravityRotation: 0,
      gravityScale: 1,
      gravityOpacity: 1,
    });
  }, [offsetX, offsetY, rotation, scale, opacity]);

  // 切换传感器状态
  const toggleSensor = useCallback(() => {
    if (enabled) {
      sensorManager.stopAll();
    } else {
      sensorManager.startAccelerometer();
      if (isAvailable.gyroscope) {
        sensorManager.startGyroscope();
      }
    }
  }, [enabled, isAvailable.gyroscope]);

  return {
    // 传感器数据
    sensorData,
    isAvailable,
    
    // 动画值
    animatedValues: {
      offsetX,
      offsetY,
      rotation,
      scale,
      opacity,
    },
    
    // 控制方法
    resetSensor,
    toggleSensor,
  };
};

// 简化版本的重力感应Hook，只返回基本的偏移值
export const useSimpleGravity = (sensitivity: number = 1) => {
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    if (!isEnabled) return;

    const handleAcceleration = (acceleration: AccelerometerData) => {
      const offset = gravityEffects.applyGravityOffset(acceleration, sensitivity);
      offsetX.value = withSpring(offset.x, { damping: 15, stiffness: 150 });
      offsetY.value = withSpring(offset.y, { damping: 15, stiffness: 150 });
    };

    sensorManager.setCallbacks({ onAccelerometerChange: handleAcceleration });
    sensorManager.startAccelerometer();

    return () => {
      sensorManager.stopAccelerometer();
    };
  }, [isEnabled, sensitivity, offsetX, offsetY]);

  return {
    offsetX,
    offsetY,
    isEnabled,
    setIsEnabled,
  };
};