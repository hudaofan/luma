import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  ViewStyle,
} from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface Particle {
  id: number;
  x: Animated.Value;
  y: Animated.Value;
  opacity: Animated.Value;
  scale: Animated.Value;
  rotation: Animated.Value;
  color: string;
  size: number;
  speedX: number;
  speedY: number;
  life: number;
  maxLife: number;
}

interface ParticleSystemProps {
  style?: ViewStyle;
  particleCount?: number;
  colors?: string[];
  minSize?: number;
  maxSize?: number;
  minSpeed?: number;
  maxSpeed?: number;
  gravity?: number;
  wind?: number;
  emissionRate?: number;
  particleLife?: number;
  shape?: 'circle' | 'square' | 'triangle' | 'star';
  blendMode?: 'normal' | 'multiply' | 'screen' | 'overlay';
  animated?: boolean;
  continuous?: boolean;
  burst?: boolean;
  burstCount?: number;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({
  style,
  particleCount = 50,
  colors = ['#00FFFF', '#FF00FF', '#FFFF00', '#00FF00', '#FF0080'],
  minSize = 2,
  maxSize = 8,
  minSpeed = 1,
  maxSpeed = 3,
  gravity = 0.1,
  wind = 0,
  emissionRate = 5,
  particleLife = 3000,
  shape = 'circle',
  blendMode = 'normal',
  animated = true,
  continuous = true,
  burst = false,
  burstCount = 20,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const animationRef = useRef<number>();
  const lastEmissionTime = useRef(0);
  const particleIdCounter = useRef(0);
  
  // 创建单个粒子
  const createParticle = (x?: number, y?: number): Particle => {
    const id = particleIdCounter.current++;
    const size = Math.random() * (maxSize - minSize) + minSize;
    const speedX = (Math.random() - 0.5) * (maxSpeed - minSpeed) + minSpeed;
    const speedY = Math.random() * (maxSpeed - minSpeed) + minSpeed;
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    return {
      id,
      x: new Animated.Value(x ?? Math.random() * screenWidth),
      y: new Animated.Value(y ?? screenHeight + size),
      opacity: new Animated.Value(1),
      scale: new Animated.Value(1),
      rotation: new Animated.Value(0),
      color,
      size,
      speedX,
      speedY: -Math.abs(speedY), // 向上移动
      life: particleLife,
      maxLife: particleLife,
    };
  };
  
  // 更新粒子
  const updateParticles = () => {
    setParticles(prevParticles => {
      const currentTime = Date.now();
      const updatedParticles: Particle[] = [];
      
      prevParticles.forEach(particle => {
        // 更新生命周期
        particle.life -= 16; // 假设60fps，每帧16ms
        
        if (particle.life > 0) {
          // 更新位置
          const currentX = (particle.x as any)._value;
          const currentY = (particle.y as any)._value;
          
          const newX = currentX + particle.speedX + wind;
          const newY = currentY + particle.speedY;
          
          // 应用重力
          particle.speedY += gravity;
          
          // 边界检查
          if (newX >= -particle.size && newX <= screenWidth + particle.size &&
              newY >= -particle.size && newY <= screenHeight + particle.size) {
            
            particle.x.setValue(newX);
            particle.y.setValue(newY);
            
            // 更新透明度（基于生命周期）
            const lifeRatio = particle.life / particle.maxLife;
            particle.opacity.setValue(lifeRatio);
            
            // 更新缩放（基于生命周期）
            particle.scale.setValue(lifeRatio * 0.5 + 0.5);
            
            // 更新旋转
            const currentRotation = (particle.rotation as any)._value;
            particle.rotation.setValue(currentRotation + 2);
            
            updatedParticles.push(particle);
          }
        }
      });
      
      // 连续发射新粒子
      if (continuous && currentTime - lastEmissionTime.current > 1000 / emissionRate) {
        for (let i = 0; i < Math.min(emissionRate, particleCount - updatedParticles.length); i++) {
          updatedParticles.push(createParticle());
        }
        lastEmissionTime.current = currentTime;
      }
      
      return updatedParticles;
    });
  };
  
  // 爆发效果
  const triggerBurst = (x: number = screenWidth / 2, y: number = screenHeight / 2) => {
    const burstParticles: Particle[] = [];
    
    for (let i = 0; i < burstCount; i++) {
      const angle = (i / burstCount) * Math.PI * 2;
      const speed = Math.random() * (maxSpeed - minSpeed) + minSpeed;
      const particle = createParticle(x, y);
      
      particle.speedX = Math.cos(angle) * speed;
      particle.speedY = Math.sin(angle) * speed;
      
      burstParticles.push(particle);
    }
    
    setParticles(prev => [...prev, ...burstParticles]);
  };
  
  // 初始化粒子
  useEffect(() => {
    if (animated) {
      const initialParticles: Particle[] = [];
      
      for (let i = 0; i < particleCount; i++) {
        initialParticles.push(createParticle());
      }
      
      setParticles(initialParticles);
      
      if (burst) {
        triggerBurst();
      }
    }
  }, [animated, particleCount, burst]);
  
  // 动画循环
  useEffect(() => {
    if (animated) {
      const animate = () => {
        updateParticles();
        animationRef.current = requestAnimationFrame(animate);
      };
      
      animationRef.current = requestAnimationFrame(animate);
      
      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [animated]);
  
  // 获取粒子形状样式
  const getParticleShape = (particle: Particle) => {
    const baseStyle = {
      width: particle.size,
      height: particle.size,
      backgroundColor: particle.color,
    };
    
    switch (shape) {
      case 'circle':
        return {
          ...baseStyle,
          borderRadius: particle.size / 2,
        };
      case 'square':
        return baseStyle;
      case 'triangle':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderLeftWidth: particle.size / 2,
          borderRightWidth: particle.size / 2,
          borderBottomWidth: particle.size,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: particle.color,
        };
      case 'star':
        return {
          ...baseStyle,
          borderRadius: particle.size / 4,
          transform: [{ rotate: '45deg' }],
        };
      default:
        return baseStyle;
    }
  };
  
  // 获取混合模式样式
  const getBlendModeStyle = () => {
    // React Native 不直接支持混合模式，这里用透明度模拟
    switch (blendMode) {
      case 'multiply':
        return { opacity: 0.7 };
      case 'screen':
        return { opacity: 0.9 };
      case 'overlay':
        return { opacity: 0.8 };
      default:
        return {};
    }
  };
  
  if (!animated) {
    return null;
  }
  
  return (
    <View style={[styles.container, style]} pointerEvents="none">
      {particles.map(particle => (
        <Animated.View
          key={particle.id}
          style={[
            styles.particle,
            getParticleShape(particle),
            getBlendModeStyle(),
            {
              left: particle.x,
              top: particle.y,
              opacity: particle.opacity,
              transform: [
                { scale: particle.scale },
                {
                  rotate: particle.rotation.interpolate({
                    inputRange: [0, 360],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  particle: {
    position: 'absolute',
  },
});

export default ParticleSystem;