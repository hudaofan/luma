import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  interpolate,
  runOnJS,
  cancelAnimation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';

import { RootState } from '../store';
import { ANIMATION_CONFIGS, createFloatingAnimation, createGlitchAnimation } from '../utils/animations';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface ScrollingTextProps {
  text: string;
  fontSize: number;
  fontColor: string;
  backgroundColor: string;
  isPlaying: boolean;
  animationConfig: string;
  onTextPress?: () => void;
}

const ScrollingText: React.FC<ScrollingTextProps> = ({
  text,
  fontSize,
  fontColor,
  backgroundColor,
  isPlaying,
  animationConfig,
  onTextPress,
}) => {
  const { configs } = useSelector((state: RootState) => state.animationConfig);
  const { settings } = useSelector((state: RootState) => state.appState);
  
  const config = configs.find(c => c.id === animationConfig) || configs[0];
  
  const scrollAnim = useSharedValue(-screenWidth);
  const fadeAnim = useSharedValue(1);
  const scaleAnim = useSharedValue(1);
  const rotateAnim = useSharedValue(0);
  const glowAnim = useSharedValue(0);
  const floatAnim = useSharedValue(0);
  const glitchAnim = useSharedValue(0);
  
  const [textWidth, setTextWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(screenWidth);
  const [isPaused, setIsPaused] = useState(false);
  
  // 手势处理
  const panGesture = Gesture.Pan()
    .enabled(settings.enableGestures)
    .onStart(() => {
      runOnJS(setIsPaused)(true);
      scaleAnim.value = withTiming(1.05, { duration: 200 });
    })
    .onUpdate((event) => {
      const opacity = Math.max(0.3, 1 - Math.abs(event.translationY) / 200);
      fadeAnim.value = opacity;
    })
    .onEnd((event) => {
      runOnJS(setIsPaused)(false);
      scaleAnim.value = withTiming(1, { duration: 200 });
      fadeAnim.value = withTiming(1, { duration: 200 });
      
      if (event.translationY < -50 && onTextPress) {
        runOnJS(onTextPress)();
      }
    });
  
  // 启动滚动动画
  useEffect(() => {
    if (textWidth > 0 && containerWidth > 0 && isPlaying && !isPaused) {
      const distance = textWidth + containerWidth;
      const duration = (distance / config.speed) * 1000 * (2 - settings.animationSpeed);
      
      scrollAnim.value = -containerWidth;
      
      scrollAnim.value = withRepeat(
        withTiming(textWidth, { duration }),
        -1,
        false
      );
      
      return () => {
        cancelAnimation(scrollAnim);
      };
    }
  }, [textWidth, containerWidth, isPlaying, isPaused, config.speed, settings.animationSpeed]);
  
  // 霓虹发光效果
  useEffect(() => {
    if (settings.enableAnimations) {
      glowAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2000 }),
          withTiming(0, { duration: 2000 })
        ),
        -1,
        false
      );
    }
    return () => cancelAnimation(glowAnim);
  }, [settings.enableAnimations]);
  
  // 旋转效果（仅在特定配置下）
  useEffect(() => {
    if (config.effects.includes('rotate') && settings.enableAnimations) {
      rotateAnim.value = withRepeat(
        withTiming(1, { duration: 10000 }),
        -1,
        false
      );
    }
    return () => cancelAnimation(rotateAnim);
  }, [config.effects, settings.enableAnimations]);
  
  // 浮动效果
  useEffect(() => {
    if (config.effects.includes('float') && settings.enableAnimations) {
      floatAnim.value = createFloatingAnimation();
    }
    return () => cancelAnimation(floatAnim);
  }, [config.effects, settings.enableAnimations]);
  
  // 故障效果
  useEffect(() => {
    if (config.effects.includes('glitch') && settings.enableAnimations) {
      glitchAnim.value = createGlitchAnimation();
    }
    return () => cancelAnimation(glitchAnim);
  }, [config.effects, settings.enableAnimations]);
  
  // 动画样式
  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      opacity: fadeAnim.value,
      transform: [
        { scale: scaleAnim.value },
        { translateY: config.effects.includes('float') ? floatAnim.value : 0 },
      ],
    };
  });
  
  const animatedTextStyle = useAnimatedStyle(() => {
    const rotation = interpolate(rotateAnim.value, [0, 1], [0, 360]);
    const glitchX = config.effects.includes('glitch') ? glitchAnim.value : 0;
    
    return {
      transform: [
        { translateX: scrollAnim.value + glitchX },
        ...(config.effects.includes('rotate') ? [{ rotate: `${rotation}deg` }] : []),
      ],
    };
  });
  
  const animatedGlowStyle = useAnimatedStyle(() => {
    const opacity = interpolate(glowAnim.value, [0, 1], [0.3, 1]);
    return {
      opacity,
    };
  });
  
  // 获取渐变颜色
  const getGradientColors = () => {
    switch (settings.theme) {
      case 'cyberpunk':
        return ['#FF00FF', '#00FFFF', '#FF00FF'];
      case 'neon':
        return ['#FF6B6B', '#4ECDC4', '#45B7D1'];
      default:
        return ['#333333', '#666666', '#333333'];
    }
  };
  
  return (
    <View 
      style={[styles.container, { backgroundColor }]}
      onLayout={(event) => {
        const { width } = event.nativeEvent.layout;
        setContainerWidth(width);
      }}
    >
      {/* 背景渐变 */}
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.backgroundGradient}
      />
      
      {/* 霓虹发光背景 */}
      {settings.enableAnimations && (
        <Animated.View
          style={[
            styles.glowBackground,
            animatedGlowStyle,
          ]}
        />
      )}
      
      {/* 滚动文字容器 */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.textContainer, animatedContainerStyle]}>
          <Animated.View
            style={[
              styles.scrollingTextWrapper,
              animatedTextStyle,
            ]}
          >
          <Text
            style={[
              styles.scrollingText,
              {
                fontSize: fontSize * settings.animationSpeed,
                color: fontColor,
                textShadowColor: fontColor,
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: config.effects.includes('glow') ? 10 : 0,
              },
            ]}
            onLayout={(event) => {
              const { width } = event.nativeEvent.layout;
              setTextWidth(width);
            }}
          >
            {text}
          </Text>
          
          {/* 额外的发光效果 */}
          {config.effects.includes('glow') && settings.enableAnimations && (
            <Animated.Text
              style={[
                styles.scrollingText,
                styles.glowText,
                {
                  fontSize: fontSize * settings.animationSpeed,
                  color: fontColor,
                },
                animatedGlowStyle,
              ]}
            >
              {text}
            </Animated.Text>
          )}
          </Animated.View>
        </Animated.View>
      </GestureDetector>
      
      {/* 边框装饰 */}
      {settings.theme === 'cyberpunk' && (
        <View style={styles.borderDecoration}>
          <View style={[styles.cornerDecoration, styles.topLeft]} />
          <View style={[styles.cornerDecoration, styles.topRight]} />
          <View style={[styles.cornerDecoration, styles.bottomLeft]} />
          <View style={[styles.cornerDecoration, styles.bottomRight]} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  glowBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#00FFFF',
    opacity: 0.05,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  scrollingTextWrapper: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollingText: {
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
  },
  glowText: {
    position: 'absolute',
    top: 0,
    left: 0,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  borderDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  cornerDecoration: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: '#00FFFF',
    borderWidth: 2,
  },
  topLeft: {
    top: 10,
    left: 10,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 10,
    right: 10,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 10,
    left: 10,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 10,
    right: 10,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
});

export default ScrollingText;