import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from '@react-native-vector-icons/material-design-icons';
import LinearGradient from 'react-native-linear-gradient';
import { captureRef } from 'react-native-view-shot';
import Share from 'react-native-share';

import { RootState } from '../store';
import { setCurrentScreen } from '../store/slices/appStateSlice';
import ScrollingText from '../components/ScrollingText';
import AnimationControls from '../components/AnimationControls';

const { width, height } = Dimensions.get('window');

interface RouteParams {
  textId: string;
  animationConfigId: string;
}

const PreviewScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  
  const { textId, animationConfigId } = route.params as RouteParams;
  const { items } = useSelector((state: RootState) => state.textItems);
  const { configs } = useSelector((state: RootState) => state.animationConfig);
  const { settings } = useSelector((state: RootState) => state.appState);
  
  const textItem = items.find(item => item.id === textId);
  const animationConfig = configs.find(config => config.id === animationConfigId);
  
  const [isPlaying, setIsPlaying] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const previewRef = React.useRef(null);
  
  useEffect(() => {
    dispatch(setCurrentScreen('Preview'));
    
    // 3秒后自动隐藏控制栏
    const timer = setTimeout(() => {
      setShowControls(false);
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [dispatch]);
  
  // 切换控制栏显示
  const toggleControls = () => {
    setShowControls(!showControls);
  };
  
  // 导出为图片
  const exportAsImage = async () => {
    if (!previewRef.current) return;
    
    try {
      setIsExporting(true);
      const uri = await captureRef(previewRef.current, {
        format: 'png',
        quality: 1.0,
      });
      
      const shareOptions = {
        title: 'Luma跑马灯',
        message: '来自Luma跑马灯应用',
        url: uri,
        type: 'image/png',
      };
      
      await Share.open(shareOptions);
    } catch (error) {
      console.error('导出失败:', error);
      Alert.alert('导出失败', '无法导出图片，请稍后重试');
    } finally {
      setIsExporting(false);
    }
  };
  
  // 导出为GIF（模拟功能）
  const exportAsGIF = async () => {
    Alert.alert(
      'GIF导出',
      'GIF导出功能正在开发中，敬请期待！',
      [{ text: '确定' }]
    );
  };
  
  if (!textItem || !animationConfig) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle" size={64} color="#FF6B6B" />
        <Text style={styles.errorText}>内容不存在</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>返回</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {/* 预览区域 */}
      <TouchableOpacity
        style={styles.previewArea}
        activeOpacity={1}
        onPress={toggleControls}
        ref={previewRef}
      >
        <LinearGradient
          colors={['#0A0A0A', '#1A0A1A', '#0A0A0A']}
          style={styles.previewBackground}
        >
          <ScrollingText
            text={textItem.text}
            fontSize={textItem.fontSize}
            fontColor={textItem.fontColor}
            backgroundColor={textItem.backgroundColor}
            isPlaying={isPlaying}
            animationConfig={animationConfigId}
          />
        </LinearGradient>
      </TouchableOpacity>
      
      {/* 控制栏 */}
      {showControls && (
        <View style={styles.controlsOverlay}>
          {/* 顶部控制栏 */}
          <View style={styles.topControls}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-left" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            
            <Text style={styles.titleText}>{textItem.text.substring(0, 20)}...</Text>
            
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setShowControls(false)}
            >
              <Icon name="fullscreen" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          {/* 底部控制栏 */}
          <View style={styles.bottomControls}>
            <TouchableOpacity
              style={styles.playButton}
              onPress={() => setIsPlaying(!isPlaying)}
            >
              <Icon 
                name={isPlaying ? 'pause' : 'play'} 
                size={32} 
                color="#00FFFF" 
              />
            </TouchableOpacity>
            
            <View style={styles.exportButtons}>
              <TouchableOpacity
                style={[styles.exportButton, isExporting && styles.exportButtonDisabled]}
                onPress={exportAsImage}
                disabled={isExporting}
              >
                <Icon name="camera" size={20} color="#FFFFFF" />
                <Text style={styles.exportButtonText}>
                  {isExporting ? '导出中...' : '图片'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.exportButton}
                onPress={exportAsGIF}
              >
                <Icon name="file-gif-box" size={20} color="#FFFFFF" />
                <Text style={styles.exportButtonText}>GIF</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* 动画控制 */}
          <AnimationControls
            config={animationConfig}
            onConfigChange={(newConfig) => {
              // 这里可以实时更新动画配置
              console.log('动画配置更新:', newConfig);
            }}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  previewArea: {
    flex: 1,
  },
  previewBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  controlButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    padding: 10,
  },
  titleText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 20,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  playButton: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderRadius: 30,
    padding: 15,
    borderWidth: 2,
    borderColor: '#00FFFF',
  },
  exportButtons: {
    flexDirection: 'row',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  exportButtonDisabled: {
    opacity: 0.5,
  },
  exportButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
  },
  errorText: {
    fontSize: 18,
    color: '#FF6B6B',
    marginTop: 16,
    marginBottom: 32,
  },
  backButton: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00FFFF',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PreviewScreen;