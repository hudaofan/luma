import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Animated,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from '@react-native-vector-icons/material-design-icons';

import { RootState } from '../store';
import { setCurrentTextItem, togglePlayback } from '../store/slices/appStateSlice';
import { TextItem } from '../store/slices/textItemsSlice';
import CyberBackground from '../components/CyberBackground';
import ScrollingText from '../components/ScrollingText';
import NeonButton from '../components/NeonButton';
import AnimationControls from '../components/AnimationControls';
import ParticleSystem from '../components/ParticleSystem';

const { width, height } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { textItems } = useSelector((state: RootState) => state.textItems);
  const { currentConfig } = useSelector((state: RootState) => state.animationConfig);
  const { settings, isPlaying, currentTextItem } = useSelector((state: RootState) => state.appState);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [showAnimationControls, setShowAnimationControls] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  
  // 自动播放逻辑
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && textItems.length > 0) {
      interval = setInterval(() => {
        // 淡出效果
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          setCurrentIndex((prev) => {
            const newIndex = (prev + 1) % textItems.length;
            dispatch(setCurrentTextItem(textItems[newIndex]));
            return newIndex;
          });
          
          // 淡入效果
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }).start();
        });
      }, 5000); // 每5秒切换
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isPlaying, textItems.length, dispatch, fadeAnim]);
  
  // 初始化当前文本项
  useEffect(() => {
    if (textItems.length > 0 && !currentTextItem) {
      dispatch(setCurrentTextItem(textItems[0]));
    }
  }, [textItems, currentTextItem, dispatch]);
  
  const displayTextItem = currentTextItem || textItems[currentIndex] || {
    id: '1',
    text: '欢迎使用 Luma',
    fontSize: 24,
    color: '#FFFFFF',
    category: 'default',
    createdAt: Date.now(),
  };
  
  const handlePlayPause = () => {
    dispatch(togglePlayback());
  };
  
  const handlePrevious = () => {
    const newIndex = (currentIndex - 1 + textItems.length) % textItems.length;
    setCurrentIndex(newIndex);
    if (textItems[newIndex]) {
      dispatch(setCurrentTextItem(textItems[newIndex]));
    }
  };
  
  const handleNext = () => {
    const newIndex = (currentIndex + 1) % textItems.length;
    setCurrentIndex(newIndex);
    if (textItems[newIndex]) {
      dispatch(setCurrentTextItem(textItems[newIndex]));
    }
  };
  
  const handlePreview = () => {
    navigation.navigate('Preview' as never);
  };
  
  const handleEdit = () => {
    navigation.navigate('Edit' as never);
  };
  
  const handleLibrary = () => {
    navigation.navigate('Library' as never);
  };
  
  // 跳转到设置页面
  const goToSettings = () => {
    navigation.navigate('Settings');
  };
  
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* 赛博朋克背景 */}
      <CyberBackground />
      
      {/* 粒子系统 */}
      <ParticleSystem
        particleCount={settings.performanceMode === 'high' ? 50 : 20}
        colors={['#00ffff', '#ff006e', '#8338ec']}
      />
      
      {/* 主要内容区域 */}
      <Animated.View style={[styles.mainContent, { opacity: fadeAnim }]}>
        {/* 滚动文字区域 */}
        <TouchableOpacity 
          style={styles.scrollingArea}
          onPress={() => setShowControls(!showControls)}
          activeOpacity={0.9}
        >
          {displayTextItem ? (
            <ScrollingText
              text={displayTextItem.text}
              fontSize={displayTextItem.fontSize}
              color={displayTextItem.color}
              animationConfig={currentConfig}
            />
          ) : (
            <View style={styles.emptyState}>
              <Icon name="text" size={48} color="#666" />
              <Text style={styles.emptyText}>暂无文字内容</Text>
              <Text style={styles.emptySubText}>点击下方按钮添加文字</Text>
            </View>
          )}
        </TouchableOpacity>
        
        {/* 动画控制面板 */}
        {showAnimationControls && (
          <AnimationControls
            visible={showAnimationControls}
            onClose={() => setShowAnimationControls(false)}
          />
        )}
      </Animated.View>
      
      {/* 底部控制栏 */}
      <View style={styles.bottomControls}>
        {/* 播放控制 */}
        <View style={styles.playbackControls}>
          <NeonButton
            title=""
            icon="skip-previous"
            onPress={handlePrevious}
            variant="secondary"
            size="small"
            disabled={textItems.length <= 1}
          />
          
          <NeonButton
            title=""
            icon={isPlaying ? 'pause' : 'play'}
            onPress={handlePlayPause}
            variant="primary"
            size="large"
            style={styles.playButton}
          />
          
          <NeonButton
            title=""
            icon="skip-next"
            onPress={handleNext}
            variant="secondary"
            size="small"
            disabled={textItems.length <= 1}
          />
        </View>
        
        {/* 功能按钮 */}
        <View style={styles.actionButtons}>
          <NeonButton
            title="编辑"
            icon="pencil"
            onPress={handleEdit}
            variant="outline"
            size="small"
          />
          
          <NeonButton
            title="设置"
            icon="cog"
            onPress={() => setShowAnimationControls(true)}
            variant="outline"
            size="small"
          />
          
          <NeonButton
            title="预览"
            icon="eye"
            onPress={handlePreview}
            variant="outline"
            size="small"
          />
          
          <NeonButton
            title="语录库"
            icon="library"
            onPress={handleLibrary}
            variant="outline"
            size="small"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  mainContent: {
    flex: 1,
    paddingTop: 60,
    paddingBottom: 20,
  },
  scrollingArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.6,
  },
  emptyText: {
    color: '#ffffff',
    fontSize: 18,
    marginTop: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
  emptySubText: {
    color: '#888888',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  bottomControls: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 20,
  },
  playbackControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 20,
  },
  playButton: {
    marginHorizontal: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },
});

export default HomeScreen;