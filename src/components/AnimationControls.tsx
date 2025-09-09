import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import Icon from '@react-native-vector-icons/material-design-icons';
import LinearGradient from 'react-native-linear-gradient';
import Slider from '@react-native-community/slider';

import { RootState } from '../store';
import { updateAnimationConfig } from '../store/slices/animationConfigSlice';
import { AnimationConfig } from '../store/slices/animationConfigSlice';

const { width: screenWidth } = Dimensions.get('window');

interface AnimationControlsProps {
  config: AnimationConfig;
  onConfigChange?: (config: AnimationConfig) => void;
  visible?: boolean;
}

const AnimationControls: React.FC<AnimationControlsProps> = ({
  config,
  onConfigChange,
  visible = true,
}) => {
  const dispatch = useDispatch();
  const { settings } = useSelector((state: RootState) => state.appState);
  
  const [showModal, setShowModal] = useState(false);
  const [localConfig, setLocalConfig] = useState<AnimationConfig>(config);
  
  if (!visible) return null;
  
  // 更新本地配置
  const updateLocalConfig = (updates: Partial<AnimationConfig>) => {
    const newConfig = { ...localConfig, ...updates };
    setLocalConfig(newConfig);
    
    if (onConfigChange) {
      onConfigChange(newConfig);
    }
  };
  
  // 保存配置到Redux
  const saveConfig = () => {
    dispatch(updateAnimationConfig(localConfig));
    setShowModal(false);
  };
  
  // 重置配置
  const resetConfig = () => {
    setLocalConfig(config);
    if (onConfigChange) {
      onConfigChange(config);
    }
  };
  
  // 切换效果
  const toggleEffect = (effect: string) => {
    const effects = localConfig.effects.includes(effect)
      ? localConfig.effects.filter(e => e !== effect)
      : [...localConfig.effects, effect];
    
    updateLocalConfig({ effects });
  };
  
  // 预设配置
  const presetConfigs = [
    {
      name: '经典',
      icon: 'star',
      config: {
        speed: 50,
        direction: 'left' as const,
        effects: ['smooth'],
        easing: 'linear' as const,
      },
    },
    {
      name: '赛博朋克',
      icon: 'robot',
      config: {
        speed: 80,
        direction: 'left' as const,
        effects: ['glow', 'pulse'],
        easing: 'ease-in-out' as const,
      },
    },
    {
      name: '快速',
      icon: 'flash',
      config: {
        speed: 120,
        direction: 'left' as const,
        effects: ['smooth', 'blur'],
        easing: 'ease-out' as const,
      },
    },
    {
      name: '炫酷',
      icon: 'fire',
      config: {
        speed: 60,
        direction: 'left' as const,
        effects: ['glow', 'rotate', 'pulse'],
        easing: 'bounce' as const,
      },
    },
  ];
  
  return (
    <View style={styles.container}>
      {/* 快速控制栏 */}
      <View style={styles.quickControls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => setShowModal(true)}
        >
          <Icon name="tune" size={20} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.speedControl}>
          <Icon name="speedometer" size={16} color="#CCCCCC" />
          <Slider
            style={styles.speedSlider}
            minimumValue={10}
            maximumValue={200}
            value={localConfig.speed}
            onValueChange={(value) => updateLocalConfig({ speed: value })}
            minimumTrackTintColor="#00FFFF"
            maximumTrackTintColor="#333333"
            thumbStyle={{ backgroundColor: '#FFFFFF', width: 16, height: 16 }}
          />
          <Text style={styles.speedText}>{Math.round(localConfig.speed)}</Text>
        </View>
        
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => {
            const newDirection = localConfig.direction === 'left' ? 'right' : 'left';
            updateLocalConfig({ direction: newDirection });
          }}
        >
          <Icon 
            name={localConfig.direction === 'left' ? 'arrow-left' : 'arrow-right'} 
            size={20} 
            color="#FFFFFF" 
          />
        </TouchableOpacity>
      </View>
      
      {/* 详细设置模态框 */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <LinearGradient
            colors={['#0A0A0A', '#1A0A1A', '#0A0A0A']}
            style={styles.modalContent}
          >
            {/* 模态框头部 */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>动画设置</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowModal(false)}
              >
                <Icon name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            {/* 预设配置 */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>预设配置</Text>
              <View style={styles.presetGrid}>
                {presetConfigs.map((preset, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.presetButton}
                    onPress={() => updateLocalConfig(preset.config)}
                  >
                    <Icon name={preset.icon} size={24} color="#00FFFF" />
                    <Text style={styles.presetText}>{preset.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            {/* 速度设置 */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>速度: {Math.round(localConfig.speed)}</Text>
              <Slider
                style={styles.fullSlider}
                minimumValue={10}
                maximumValue={200}
                value={localConfig.speed}
                onValueChange={(value) => updateLocalConfig({ speed: value })}
                minimumTrackTintColor="#00FFFF"
                maximumTrackTintColor="#333333"
                thumbStyle={{ backgroundColor: '#FFFFFF' }}
              />
            </View>
            
            {/* 缓动函数 */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>缓动效果</Text>
              <View style={styles.easingOptions}>
                {['linear', 'ease-in', 'ease-out', 'ease-in-out', 'bounce'].map((easing) => (
                  <TouchableOpacity
                    key={easing}
                    style={[
                      styles.easingButton,
                      localConfig.easing === easing && styles.easingButtonActive,
                    ]}
                    onPress={() => updateLocalConfig({ easing: easing as any })}
                  >
                    <Text style={styles.easingText}>{easing}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            {/* 特效设置 */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>特效</Text>
              <View style={styles.effectsGrid}>
                {[
                  { name: 'smooth', icon: 'wave', label: '平滑' },
                  { name: 'glow', icon: 'lightbulb', label: '发光' },
                  { name: 'pulse', icon: 'heart-pulse', label: '脉冲' },
                  { name: 'rotate', icon: 'rotate-3d', label: '旋转' },
                  { name: 'blur', icon: 'blur', label: '模糊' },
                  { name: 'shake', icon: 'vibrate', label: '震动' },
                ].map((effect) => (
                  <TouchableOpacity
                    key={effect.name}
                    style={[
                      styles.effectButton,
                      localConfig.effects.includes(effect.name) && styles.effectButtonActive,
                    ]}
                    onPress={() => toggleEffect(effect.name)}
                  >
                    <Icon 
                      name={effect.icon} 
                      size={20} 
                      color={localConfig.effects.includes(effect.name) ? '#00FFFF' : '#CCCCCC'} 
                    />
                    <Text style={[
                      styles.effectText,
                      localConfig.effects.includes(effect.name) && styles.effectTextActive,
                    ]}>
                      {effect.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            {/* 底部按钮 */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.footerButton, styles.resetButton]}
                onPress={resetConfig}
              >
                <Icon name="restore" size={20} color="#FFFFFF" />
                <Text style={styles.footerButtonText}>重置</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.footerButton, styles.saveButton]}
                onPress={saveConfig}
              >
                <Icon name="check" size={20} color="#FFFFFF" />
                <Text style={styles.footerButtonText}>保存</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  quickControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.3)',
  },
  controlButton: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderRadius: 20,
    padding: 8,
    marginHorizontal: 4,
  },
  speedControl: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 12,
  },
  speedSlider: {
    flex: 1,
    height: 30,
    marginHorizontal: 8,
  },
  speedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    minWidth: 30,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 8,
  },
  section: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  presetGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  presetButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.3)',
  },
  presetText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 8,
    fontWeight: 'bold',
  },
  fullSlider: {
    width: '100%',
    height: 40,
  },
  easingOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  easingButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  easingButtonActive: {
    borderColor: '#00FFFF',
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
  },
  easingText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  effectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  effectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  effectButtonActive: {
    borderColor: '#00FFFF',
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
  },
  effectText: {
    color: '#CCCCCC',
    fontSize: 12,
    marginLeft: 6,
  },
  effectTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    flex: 1,
    marginHorizontal: 8,
    justifyContent: 'center',
  },
  resetButton: {
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    borderWidth: 1,
    borderColor: '#FFC107',
  },
  saveButton: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: '#00FFFF',
  },
  footerButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default AnimationControls;