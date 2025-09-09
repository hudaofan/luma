import React, { useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  GestureResponderEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';
import Icon from '@react-native-vector-icons/material-design-icons';

import { ANIMATION_CONFIGS, createPulseAnimation } from '../utils/animations';

interface NeonButtonProps {
  title?: string;
  onPress?: (event: GestureResponderEvent) => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning';
  size?: 'small' | 'medium' | 'large';
  icon?: string;
  iconPosition?: 'left' | 'right';
  glowIntensity?: number;
  animated?: boolean;
  loading?: boolean;
}

const NeonButton: React.FC<NeonButtonProps> = ({
  title = '',
  onPress,
  style,
  textStyle,
  disabled = false,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  glowIntensity = 1,
  animated = true,
  loading = false,
}) => {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.5);
  const rotation = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  
  // 动画效果
  useEffect(() => {
    if (animated && !disabled) {
      // 发光动画
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1500 }),
          withTiming(0.5, { duration: 1500 })
        ),
        -1,
        true
      );
      
      // 脉冲动画
      pulseScale.value = createPulseAnimation(pulseScale, 0.98, 1.02, 2000);
    }
  }, [animated, disabled]);
  
  // 加载动画
  useEffect(() => {
    if (loading) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 1000 }),
        -1,
        false
      );
    } else {
      rotation.value = 0;
    }
  }, [loading]);
  
  // 手势处理
  const tapGesture = Gesture.Tap()
    .onBegin(() => {
      if (!disabled && !loading) {
        scale.value = withSpring(0.95, ANIMATION_CONFIGS.spring);
      }
    })
    .onFinalize(() => {
      if (!disabled && !loading) {
        scale.value = withSpring(1, ANIMATION_CONFIGS.spring);
        if (onPress) {
          runOnJS(onPress)({} as GestureResponderEvent);
        }
      }
    });
  
  // 获取变体样式
  const getVariantStyles = () => {
    const variants = {
      primary: {
        colors: ['#00FFFF', '#0080FF', '#00FFFF'],
        shadowColor: '#00FFFF',
        borderColor: '#00FFFF',
      },
      secondary: {
        colors: ['#FF00FF', '#8000FF', '#FF00FF'],
        shadowColor: '#FF00FF',
        borderColor: '#FF00FF',
      },
      danger: {
        colors: ['#FF0040', '#FF0080', '#FF0040'],
        shadowColor: '#FF0040',
        borderColor: '#FF0040',
      },
      success: {
        colors: ['#00FF80', '#00FF40', '#00FF80'],
        shadowColor: '#00FF80',
        borderColor: '#00FF80',
      },
      warning: {
        colors: ['#FFFF00', '#FFD700', '#FFFF00'],
        shadowColor: '#FFFF00',
        borderColor: '#FFFF00',
      },
    };
    
    return variants[variant];
  };
  
  // 获取尺寸样式
  const getSizeStyles = () => {
    const sizes = {
      small: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        fontSize: 12,
        iconSize: 16,
        borderRadius: 8,
      },
      medium: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        fontSize: 14,
        iconSize: 20,
        borderRadius: 12,
      },
      large: {
        paddingHorizontal: 28,
        paddingVertical: 16,
        fontSize: 16,
        iconSize: 24,
        borderRadius: 16,
      },
    };
    
    return sizes[size];
  };
  
  const variantStyle = getVariantStyles();
  const sizeStyle = getSizeStyles();
  
  // 动画样式
  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { scale: animated ? pulseScale.value : 1 },
      ],
      shadowOpacity: animated ? interpolate(glowOpacity.value, [0.5, 1], [0.3, 0.8]) : 0.5,
    };
  });
  
  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });
  
  const animatedGlowStyle = useAnimatedStyle(() => {
    return {
      opacity: animated ? interpolate(glowOpacity.value, [0.5, 1], [0.2, 0.6]) : 0.3,
    };
  });
  
  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        style={[
          {
            shadowColor: variantStyle.shadowColor,
            shadowOffset: { width: 0, height: 0 },
            shadowRadius: 8,
            elevation: 8,
          },
          animatedContainerStyle,
          style,
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={disabled || loading}
        >
        <LinearGradient
          colors={disabled ? ['#333333', '#555555', '#333333'] : variantStyle.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            {
              paddingHorizontal: sizeStyle.paddingHorizontal,
              paddingVertical: sizeStyle.paddingVertical,
              borderRadius: sizeStyle.borderRadius,
              borderColor: disabled ? '#555555' : variantStyle.borderColor,
              opacity: disabled ? 0.5 : 1,
            },
          ]}
        >
          {/* 内容容器 */}
          <Animated.View
            style={[
              styles.content,
              loading && { opacity: 0.7 },
            ]}
          >
            {/* 左侧图标 */}
            {icon && iconPosition === 'left' && (
              <Animated.View
                style={[
                  styles.iconContainer,
                  loading && animatedIconStyle,
                ]}
              >
                <Icon
                  name={loading ? 'loading' : icon}
                  size={sizeStyle.iconSize}
                  color={disabled ? '#AAAAAA' : '#FFFFFF'}
                />
              </Animated.View>
            )}
            
            {/* 文字 */}
            {title ? (
              <Text
                style={[
                  styles.text,
                  {
                    fontSize: sizeStyle.fontSize,
                    color: disabled ? '#AAAAAA' : '#FFFFFF',
                  },
                  textStyle,
                ]}
              >
                {title}
              </Text>
            ) : null}
            
            {/* 右侧图标 */}
            {icon && iconPosition === 'right' && (
              <Animated.View
                style={[
                  styles.iconContainer,
                  loading && animatedIconStyle,
                ]}
              >
                <Icon
                  name={loading ? 'loading' : icon}
                  size={sizeStyle.iconSize}
                  color={disabled ? '#AAAAAA' : '#FFFFFF'}
                />
              </Animated.View>
            )}
          </Animated.View>
          
          {/* 发光边框 */}
          {animated && !disabled && (
            <Animated.View
              style={[
                styles.glowBorder,
                {
                  borderRadius: sizeStyle.borderRadius,
                  borderColor: variantStyle.borderColor,
                },
                animatedGlowStyle,
              ]}
            />
          )}
        </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  gradient: {
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  iconContainer: {
    marginHorizontal: 4,
  },
  glowBorder: {
    position: 'absolute',
    top: -1,
    left: -1,
    right: -1,
    bottom: -1,
    borderWidth: 2,
    pointerEvents: 'none',
  },
});

export default NeonButton;