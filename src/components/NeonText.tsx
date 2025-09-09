import React, { useEffect } from 'react';
import {
  Text,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  interpolate,
  cancelAnimation,
} from 'react-native-reanimated';
import { createNeonGlowAnimation, createFlickerAnimation, createTypewriterAnimation } from '../utils/animations';

interface NeonTextProps {
  children: React.ReactNode;
  style?: TextStyle;
  containerStyle?: ViewStyle;
  color?: string;
  glowColor?: string;
  animated?: boolean;
  glowIntensity?: number;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  variant?: 'default' | 'cyberpunk' | 'matrix' | 'neon' | 'retro' | 'glow';
  flickering?: boolean;
  pulsing?: boolean;
  typewriter?: boolean;
  glitch?: boolean;
}

const NeonText: React.FC<NeonTextProps> = ({
  children,
  style,
  containerStyle,
  color,
  glowColor,
  animated = true,
  glowIntensity = 1,
  fontSize = 16,
  fontWeight = 'normal',
  variant = 'default',
  flickering = false,
  pulsing = false,
  typewriter = false,
  glitch = false,
}) => {
  const glowAnim = useSharedValue(0.5);
  const flickerAnim = useSharedValue(1);
  const pulseAnim = useSharedValue(1);
  const typewriterAnim = useSharedValue(0);
  const glitchAnim = useSharedValue(0);
  
  // 获取变体样式
  const getVariantStyles = () => {
    const variants = {
      default: {
        color: color || '#FFFFFF',
        glowColor: glowColor || '#00FFFF',
        shadowRadius: 8,
      },
      cyberpunk: {
        color: color || '#00FFFF',
        glowColor: glowColor || '#FF00FF',
        shadowRadius: 12,
      },
      matrix: {
        color: color || '#00FF00',
        glowColor: glowColor || '#008000',
        shadowRadius: 6,
      },
      neon: {
        color: color || '#FF0080',
        glowColor: glowColor || '#FF00FF',
        shadowRadius: 15,
      },
      retro: {
        color: color || '#FFFF00',
        glowColor: glowColor || '#FFA500',
        shadowRadius: 10,
      },
      glow: {
        color: color || '#FFFFFF',
        glowColor: glowColor || '#00FFFF',
        shadowRadius: 20,
      },
    };
    
    return variants[variant];
  };
  
  const variantStyle = getVariantStyles();
  
  // 发光动画
  useEffect(() => {
    if (animated && !flickering && !pulsing && !typewriter) {
      glowAnim.value = createNeonGlowAnimation();
    }
    return () => cancelAnimation(glowAnim);
  }, [animated, flickering, pulsing, typewriter]);
  
  // 闪烁动画
  useEffect(() => {
    if (flickering) {
      flickerAnim.value = createFlickerAnimation();
    } else {
      flickerAnim.value = 1;
    }
    return () => cancelAnimation(flickerAnim);
  }, [flickering]);
  
  // 脉冲动画
  useEffect(() => {
    if (pulsing) {
      pulseAnim.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        false
      );
    } else {
      pulseAnim.value = 1;
    }
    return () => cancelAnimation(pulseAnim);
  }, [pulsing]);
  
  // 打字机效果
  useEffect(() => {
    if (typewriter) {
      const textLength = String(children).length;
      typewriterAnim.value = withTiming(textLength, {
        duration: textLength * 100,
      });
    } else {
      typewriterAnim.value = String(children).length;
    }
    return () => cancelAnimation(typewriterAnim);
  }, [typewriter, children]);
  
  // 故障效果
  useEffect(() => {
    if (glitch) {
      glitchAnim.value = withRepeat(
        withSequence(
          withTiming(Math.random() * 4 - 2, { duration: 50 }),
          withTiming(0, { duration: 50 }),
          withDelay(Math.random() * 2000 + 500, withTiming(0, { duration: 0 }))
        ),
        -1,
        false
      );
    } else {
      glitchAnim.value = 0;
    }
    return () => cancelAnimation(glitchAnim);
  }, [glitch]);
  
  // 动画样式
  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: pulseAnim.value },
        { translateX: glitchAnim.value },
      ],
    };
  });
  
  const animatedGlowStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      glowAnim.value,
      [0, 1],
      [0.3, 1]
    );
    const shadowRadius = interpolate(
      glowAnim.value,
      [0, 1],
      [variantStyle.shadowRadius * 0.5, variantStyle.shadowRadius * glowIntensity]
    );
    
    return {
      opacity: flickering ? flickerAnim.value : opacity,
      textShadowRadius: shadowRadius,
    };
  });
  
  const animatedTypewriterStyle = useAnimatedStyle(() => {
    if (!typewriter) return {};
    
    const textLength = String(children).length;
    const visibleLength = Math.floor(typewriterAnim.value);
    
    return {
      width: `${(visibleLength / textLength) * 100}%`,
    };
  });
  
  // 基础样式
  const baseTextStyle: TextStyle = {
    fontSize,
    fontWeight,
    color: variantStyle.color,
    textAlign: 'center',
    textShadowColor: variantStyle.glowColor,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: variantStyle.shadowRadius * glowIntensity,
  };
  
  // 处理打字机效果的文本
  const getDisplayText = () => {
    if (typewriter) {
      const textLength = String(children).length;
      const visibleLength = Math.floor(typewriterAnim.value);
      return String(children).substring(0, visibleLength);
    }
    return children;
  };
  
  return (
    <Animated.View
      style={[
        containerStyle,
        animatedContainerStyle,
      ]}
    >
      {/* 背景发光层 */}
      {(animated || flickering) && (
        <Animated.Text
          style={[
            styles.glowLayer,
            baseTextStyle,
            {
              fontSize: fontSize * 1.1,
              opacity: 0.1,
            },
            animatedGlowStyle,
            style,
          ]}
        >
          {getDisplayText()}
        </Animated.Text>
      )}
      
      {/* 中间发光层 */}
      {(animated || flickering) && (
        <Animated.Text
          style={[
            styles.midGlowLayer,
            baseTextStyle,
            {
              fontSize: fontSize * 1.05,
              opacity: 0.3,
            },
            animatedGlowStyle,
            style,
          ]}
        >
          {getDisplayText()}
        </Animated.Text>
      )}
      
      {/* 主文字层 */}
      <Animated.View style={typewriter ? [styles.typewriterContainer, animatedTypewriterStyle] : undefined}>
        <Animated.Text
          style={[
            styles.mainText,
            baseTextStyle,
            animatedGlowStyle,
            style,
          ]}
        >
          {getDisplayText()}
          {typewriter && (
            <Animated.Text style={[baseTextStyle, styles.cursor]}>|</Animated.Text>
          )}
        </Animated.Text>
      </Animated.View>
      
      {/* 高光层 */}
      {(animated || flickering) && variant === 'glow' && (
        <Animated.Text
          style={[
            styles.highlightLayer,
            {
              fontSize,
              fontWeight,
              color: '#FFFFFF',
              opacity: 0.8,
              textShadowColor: '#FFFFFF',
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 5,
            },
            animatedGlowStyle,
            style,
          ]}
        >
          {getDisplayText()}
        </Animated.Text>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  glowLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  midGlowLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  mainText: {
    zIndex: 2,
  },
  highlightLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 3,
  },
  typewriterContainer: {
    overflow: 'hidden',
  },
  cursor: {
    opacity: 1,
  },
});

export default NeonText;