import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from '@react-native-vector-icons/material-community-icons';

const { width, height } = Dimensions.get('window');

const LoadingScreen: React.FC = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    // 启动动画序列
    const startAnimations = () => {
      // 淡入和缩放动画
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
      
      // 旋转动画
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      ).start();
      
      // 脉冲动画
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    
    startAnimations();
  }, [fadeAnim, scaleAnim, rotateAnim, pulseAnim]);
  
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  
  return (
    <LinearGradient
      colors={['#0A0A0A', '#1A0A1A', '#2A0A2A', '#1A0A1A', '#0A0A0A']}
      style={styles.container}
    >
      {/* 背景装饰 */}
      <View style={styles.backgroundDecoration}>
        {[...Array(20)].map((_, index) => (
          <Animated.View
            key={index}
            style={[
              styles.backgroundDot,
              {
                left: Math.random() * width,
                top: Math.random() * height,
                opacity: fadeAnim,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
        ))}
      </View>
      
      {/* 主要内容 */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Logo区域 */}
        <View style={styles.logoContainer}>
          <Animated.View
            style={[
              styles.logoBackground,
              {
                transform: [{ rotate: spin }, { scale: pulseAnim }],
              },
            ]}
          >
            <Icon name="flash" size={60} color="#00FFFF" />
          </Animated.View>
          
          <Text style={styles.appName}>LUMA</Text>
          <Text style={styles.appSubtitle}>跑马灯</Text>
        </View>
        
        {/* 加载指示器 */}
        <View style={styles.loadingContainer}>
          <Animated.View
            style={[
              styles.loadingSpinner,
              {
                transform: [{ rotate: spin }],
              },
            ]}
          >
            <View style={styles.spinnerRing} />
            <View style={[styles.spinnerRing, styles.spinnerRingInner]} />
          </Animated.View>
          
          <Text style={styles.loadingText}>正在加载...</Text>
        </View>
        
        {/* 版本信息 */}
        <Animated.View
          style={[
            styles.versionContainer,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <Text style={styles.versionText}>v1.0.0</Text>
        </Animated.View>
      </Animated.View>
      
      {/* 底部装饰线条 */}
      <Animated.View
        style={[
          styles.bottomDecoration,
          {
            opacity: fadeAnim,
          },
        ]}
      >
        {[...Array(5)].map((_, index) => (
          <View
            key={index}
            style={[
              styles.decorationLine,
              {
                width: (index + 1) * 60,
                marginBottom: 4,
              },
            ]}
          />
        ))}
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
  },
  backgroundDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backgroundDot: {
    position: 'absolute',
    width: 2,
    height: 2,
    backgroundColor: '#00FFFF',
    borderRadius: 1,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#00FFFF',
    shadowColor: '#00FFFF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 8,
    textShadowColor: '#00FFFF',
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 10,
  },
  appSubtitle: {
    fontSize: 16,
    color: '#CCCCCC',
    marginTop: 8,
    letterSpacing: 2,
  },
  loadingContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loadingSpinner: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  spinnerRing: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'transparent',
    borderTopColor: '#00FFFF',
    borderRightColor: '#00FFFF',
  },
  spinnerRingInner: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderTopColor: '#FF00FF',
    borderRightColor: '#FF00FF',
  },
  loadingText: {
    fontSize: 14,
    color: '#CCCCCC',
    letterSpacing: 1,
  },
  versionContainer: {
    position: 'absolute',
    bottom: -100,
  },
  versionText: {
    fontSize: 12,
    color: '#666666',
    letterSpacing: 1,
  },
  bottomDecoration: {
    position: 'absolute',
    bottom: 60,
    alignItems: 'center',
  },
  decorationLine: {
    height: 1,
    backgroundColor: '#00FFFF',
    opacity: 0.3,
  },
});

export default LoadingScreen;