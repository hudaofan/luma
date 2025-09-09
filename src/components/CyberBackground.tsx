import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface CyberBackgroundProps {
  style?: ViewStyle;
  variant?: 'default' | 'dark' | 'neon' | 'matrix' | 'cyberpunk';
  animated?: boolean;
  particleCount?: number;
  children?: React.ReactNode;
}

interface Particle {
  id: number;
  x: Animated.Value;
  y: Animated.Value;
  opacity: Animated.Value;
  scale: Animated.Value;
  color: string;
  speed: number;
}

const CyberBackground: React.FC<CyberBackgroundProps> = ({
  style,
  variant = 'default',
  animated = true,
  particleCount = 20,
  children,
}) => {
  const { settings } = useSelector((state: RootState) => state.appState);
  const [particles, setParticles] = useState<Particle[]>([]);
  const gradientAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  
  // 初始化粒子
  useEffect(() => {
    if (animated) {
      const newParticles: Particle[] = [];
      
      for (let i = 0; i < particleCount; i++) {
        newParticles.push({
          id: i,
          x: new Animated.Value(Math.random() * screenWidth),
          y: new Animated.Value(Math.random() * screenHeight),
          opacity: new Animated.Value(Math.random() * 0.8 + 0.2),
          scale: new Animated.Value(Math.random() * 0.5 + 0.5),
          color: getRandomParticleColor(variant),
          speed: Math.random() * 2 + 1,
        });
      }
      
      setParticles(newParticles);
    }
  }, [animated, particleCount, variant]);
  
  // 渐变动画
  useEffect(() => {
    if (animated) {
      const gradientAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(gradientAnim, {
            toValue: 1,
            duration: 8000,
            useNativeDriver: false,
          }),
          Animated.timing(gradientAnim, {
            toValue: 0,
            duration: 8000,
            useNativeDriver: false,
          }),
        ])
      );
      
      gradientAnimation.start();
      
      return () => gradientAnimation.stop();
    }
  }, [animated, gradientAnim]);
  
  // 脉冲动画
  useEffect(() => {
    if (animated) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: false,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: false,
          }),
        ])
      );
      
      pulseAnimation.start();
      
      return () => pulseAnimation.stop();
    }
  }, [animated, pulseAnim]);
  
  // 粒子动画
  useEffect(() => {
    if (animated && particles.length > 0) {
      const animations = particles.map((particle) => {
        const moveAnimation = Animated.loop(
          Animated.sequence([
            Animated.timing(particle.y, {
              toValue: -50,
              duration: (screenHeight + 50) / particle.speed * 100,
              useNativeDriver: false,
            }),
            Animated.timing(particle.y, {
              toValue: screenHeight + 50,
              duration: 0,
              useNativeDriver: false,
            }),
          ])
        );
        
        const opacityAnimation = Animated.loop(
          Animated.sequence([
            Animated.timing(particle.opacity, {
              toValue: 0.1,
              duration: 3000,
              useNativeDriver: false,
            }),
            Animated.timing(particle.opacity, {
              toValue: 0.8,
              duration: 3000,
              useNativeDriver: false,
            }),
          ])
        );
        
        const scaleAnimation = Animated.loop(
          Animated.sequence([
            Animated.timing(particle.scale, {
              toValue: 0.2,
              duration: 4000,
              useNativeDriver: false,
            }),
            Animated.timing(particle.scale, {
              toValue: 1,
              duration: 4000,
              useNativeDriver: false,
            }),
          ])
        );
        
        return Animated.parallel([
          moveAnimation,
          opacityAnimation,
          scaleAnimation,
        ]);
      });
      
      const combinedAnimation = Animated.parallel(animations);
      combinedAnimation.start();
      
      return () => combinedAnimation.stop();
    }
  }, [animated, particles]);
  
  // 获取随机粒子颜色
  const getRandomParticleColor = (variant: string): string => {
    const colorSets = {
      default: ['#00FFFF', '#FF00FF', '#FFFF00', '#00FF00'],
      dark: ['#333333', '#666666', '#999999', '#CCCCCC'],
      neon: ['#00FFFF', '#FF0080', '#80FF00', '#FF8000'],
      matrix: ['#00FF00', '#008000', '#00FF80', '#80FF00'],
      cyberpunk: ['#FF0040', '#00FFFF', '#FF00FF', '#FFFF00'],
    };
    
    const colors = colorSets[variant as keyof typeof colorSets] || colorSets.default;
    return colors[Math.floor(Math.random() * colors.length)];
  };
  
  // 获取渐变颜色
  const getGradientColors = () => {
    const gradientSets = {
      default: {
        start: ['#000000', '#0A0A0A', '#000000'],
        end: ['#001122', '#002244', '#001122'],
      },
      dark: {
        start: ['#000000', '#111111', '#000000'],
        end: ['#222222', '#333333', '#222222'],
      },
      neon: {
        start: ['#000011', '#001122', '#000011'],
        end: ['#110022', '#220044', '#110022'],
      },
      matrix: {
        start: ['#000000', '#001100', '#000000'],
        end: ['#002200', '#004400', '#002200'],
      },
      cyberpunk: {
        start: ['#0A0A0A', '#1A0A1A', '#0A0A0A'],
        end: ['#2A0A2A', '#4A0A4A', '#2A0A2A'],
      },
    };
    
    const gradientSet = gradientSets[variant as keyof typeof gradientSets] || gradientSets.default;
    
    if (animated) {
      const interpolatedColors = gradientSet.start.map((startColor, index) => {
        return gradientAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [startColor, gradientSet.end[index]],
        });
      });
      return interpolatedColors;
    }
    
    return gradientSet.start;
  };
  
  const gradientColors = getGradientColors();
  
  return (
    <View style={[styles.container, style]}>
      {/* 主背景渐变 */}
      <LinearGradient
        colors={animated ? gradientColors as any : gradientColors as string[]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      />
      
      {/* 脉冲层 */}
      {animated && (
        <Animated.View
          style={[
            styles.pulseLayer,
            {
              opacity: pulseAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.1, 0.3],
              }),
            },
          ]}
        >
          <LinearGradient
            colors={['transparent', 'rgba(0, 255, 255, 0.1)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          />
        </Animated.View>
      )}
      
      {/* 网格层 */}
      <View style={styles.gridLayer}>
        {Array.from({ length: 10 }).map((_, i) => (
          <View key={`h-${i}`} style={[styles.gridLine, styles.horizontalLine, { top: (i * screenHeight) / 10 }]} />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <View key={`v-${i}`} style={[styles.gridLine, styles.verticalLine, { left: (i * screenWidth) / 10 }]} />
        ))}
      </View>
      
      {/* 粒子层 */}
      {animated && particles.map((particle) => (
        <Animated.View
          key={particle.id}
          style={[
            styles.particle,
            {
              left: particle.x,
              top: particle.y,
              opacity: particle.opacity,
              transform: [{ scale: particle.scale }],
              backgroundColor: particle.color,
            },
          ]}
        />
      ))}
      
      {/* 扫描线效果 */}
      {animated && (
        <Animated.View
          style={[
            styles.scanLine,
            {
              top: gradientAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, screenHeight],
              }),
            },
          ]}
        />
      )}
      
      {/* 内容层 */}
      <View style={styles.contentLayer}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  pulseLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gridLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: '#00FFFF',
  },
  horizontalLine: {
    left: 0,
    right: 0,
    height: 1,
  },
  verticalLine: {
    top: 0,
    bottom: 0,
    width: 1,
  },
  particle: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#00FFFF',
    opacity: 0.6,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  contentLayer: {
    flex: 1,
    zIndex: 10,
  },
});

export default CyberBackground;