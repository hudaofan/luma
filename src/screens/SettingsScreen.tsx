import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Dimensions,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import Icon from '@react-native-vector-icons/material-design-icons';
import LinearGradient from 'react-native-linear-gradient';
import Slider from '@react-native-community/slider';

import { RootState } from '../store';
import {
  updateSettings,
  setCurrentScreen,
  resetToDefaults,
} from '../store/slices/appStateSlice';
import { clearAllTextItems } from '../store/slices/textItemsSlice';
import { clearAllAnimationConfigs } from '../store/slices/animationConfigSlice';

const { width } = Dimensions.get('window');

interface SettingItemProps {
  title: string;
  subtitle?: string;
  icon: string;
  children: React.ReactNode;
}

const SettingItem: React.FC<SettingItemProps> = ({ title, subtitle, icon, children }) => {
  return (
    <View style={styles.settingItem}>
      <View style={styles.settingHeader}>
        <Icon name={icon} size={24} color="#00FFFF" />
        <View style={styles.settingTitleContainer}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingContent}>
        {children}
      </View>
    </View>
  );
};

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  
  const { settings } = useSelector((state: RootState) => state.appState);
  const { items } = useSelector((state: RootState) => state.textItems);
  const { configs } = useSelector((state: RootState) => state.animationConfig);
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  React.useEffect(() => {
    dispatch(setCurrentScreen('Settings'));
  }, [dispatch]);
  
  // 更新设置
  const updateSetting = (key: string, value: any) => {
    dispatch(updateSettings({ [key]: value }));
  };
  
  // 重置所有设置
  const handleResetSettings = () => {
    Alert.alert(
      '重置设置',
      '确定要重置所有设置到默认值吗？此操作不可撤销。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: () => {
            dispatch(resetToDefaults());
            Alert.alert('成功', '设置已重置到默认值');
          },
        },
      ]
    );
  };
  
  // 清空所有数据
  const handleClearAllData = () => {
    Alert.alert(
      '清空数据',
      '确定要清空所有文字条目和动画配置吗？此操作不可撤销。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: () => {
            dispatch(clearAllTextItems());
            dispatch(clearAllAnimationConfigs());
            Alert.alert('成功', '所有数据已清空');
          },
        },
      ]
    );
  };
  
  // 导出数据
  const handleExportData = () => {
    const exportData = {
      textItems: items,
      animationConfigs: configs,
      settings: settings,
      exportTime: new Date().toISOString(),
    };
    
    Alert.alert(
      '导出数据',
      `准备导出 ${items.length} 个文字条目和 ${configs.length} 个动画配置`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '导出',
          onPress: () => {
            // 这里可以实现实际的导出功能
            console.log('导出数据:', exportData);
            Alert.alert('成功', '数据导出功能正在开发中');
          },
        },
      ]
    );
  };
  
  return (
    <LinearGradient
      colors={['#0A0A0A', '#1A0A1A', '#0A0A0A']}
      style={styles.container}
    >
      {/* 头部 */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>设置</Text>
        <View style={styles.placeholder} />
      </View>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* 主题设置 */}
        <SettingItem
          title="主题设置"
          subtitle="自定义应用外观"
          icon="palette"
        >
          <View style={styles.themeOptions}>
            <TouchableOpacity
              style={[
                styles.themeOption,
                settings.theme === 'cyberpunk' && styles.themeOptionActive,
              ]}
              onPress={() => updateSetting('theme', 'cyberpunk')}
            >
              <Text style={styles.themeOptionText}>赛博朋克</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.themeOption,
                settings.theme === 'neon' && styles.themeOptionActive,
              ]}
              onPress={() => updateSetting('theme', 'neon')}
            >
              <Text style={styles.themeOptionText}>霓虹</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.themeOption,
                settings.theme === 'dark' && styles.themeOptionActive,
              ]}
              onPress={() => updateSetting('theme', 'dark')}
            >
              <Text style={styles.themeOptionText}>暗黑</Text>
            </TouchableOpacity>
          </View>
        </SettingItem>
        
        {/* 动画设置 */}
        <SettingItem
          title="动画设置"
          subtitle="调整动画效果和性能"
          icon="animation"
        >
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>启用动画</Text>
            <Switch
              value={settings.enableAnimations}
              onValueChange={(value) => updateSetting('enableAnimations', value)}
              trackColor={{ false: '#767577', true: '#00FFFF' }}
              thumbColor={settings.enableAnimations ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>
              动画速度: {Math.round(settings.animationSpeed * 100)}%
            </Text>
            <Slider
              style={styles.slider}
              minimumValue={0.1}
              maximumValue={2.0}
              value={settings.animationSpeed}
              onValueChange={(value) => updateSetting('animationSpeed', value)}
              minimumTrackTintColor="#00FFFF"
              maximumTrackTintColor="#333333"
              thumbStyle={{ backgroundColor: '#FFFFFF' }}
            />
          </View>
        </SettingItem>
        
        {/* 传感器设置 */}
        <SettingItem
          title="传感器设置"
          subtitle="重力感应和手势控制"
          icon="cellphone-wireless"
        >
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>重力感应</Text>
            <Switch
              value={settings.enableGyroscope}
              onValueChange={(value) => updateSetting('enableGyroscope', value)}
              trackColor={{ false: '#767577', true: '#00FFFF' }}
              thumbColor={settings.enableGyroscope ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>手势控制</Text>
            <Switch
              value={settings.enableGestures}
              onValueChange={(value) => updateSetting('enableGestures', value)}
              trackColor={{ false: '#767577', true: '#00FFFF' }}
              thumbColor={settings.enableGestures ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>
              传感器灵敏度: {Math.round(settings.gyroscopeSensitivity * 100)}%
            </Text>
            <Slider
              style={styles.slider}
              minimumValue={0.1}
              maximumValue={2.0}
              value={settings.gyroscopeSensitivity}
              onValueChange={(value) => updateSetting('gyroscopeSensitivity', value)}
              minimumTrackTintColor="#00FFFF"
              maximumTrackTintColor="#333333"
              thumbStyle={{ backgroundColor: '#FFFFFF' }}
            />
          </View>
        </SettingItem>
        
        {/* 性能设置 */}
        <SettingItem
          title="性能设置"
          subtitle="优化应用性能"
          icon="speedometer"
        >
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>高性能模式</Text>
            <Switch
              value={settings.highPerformanceMode}
              onValueChange={(value) => updateSetting('highPerformanceMode', value)}
              trackColor={{ false: '#767577', true: '#00FFFF' }}
              thumbColor={settings.highPerformanceMode ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>自动保存</Text>
            <Switch
              value={settings.autoSave}
              onValueChange={(value) => updateSetting('autoSave', value)}
              trackColor={{ false: '#767577', true: '#00FFFF' }}
              thumbColor={settings.autoSave ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
        </SettingItem>
        
        {/* 高级设置 */}
        <TouchableOpacity
          style={styles.advancedToggle}
          onPress={() => setShowAdvanced(!showAdvanced)}
        >
          <Icon name="cog" size={24} color="#00FFFF" />
          <Text style={styles.advancedToggleText}>高级设置</Text>
          <Icon 
            name={showAdvanced ? 'chevron-up' : 'chevron-down'} 
            size={24} 
            color="#FFFFFF" 
          />
        </TouchableOpacity>
        
        {showAdvanced && (
          <View style={styles.advancedSettings}>
            {/* 数据管理 */}
            <SettingItem
              title="数据管理"
              subtitle="备份和恢复数据"
              icon="database"
            >
              <View style={styles.dataStats}>
                <Text style={styles.dataStatsText}>文字条目: {items.length}</Text>
                <Text style={styles.dataStatsText}>动画配置: {configs.length}</Text>
              </View>
              
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleExportData}
                >
                  <Icon name="export" size={20} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>导出数据</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.dangerButton]}
                  onPress={handleClearAllData}
                >
                  <Icon name="delete" size={20} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>清空数据</Text>
                </TouchableOpacity>
              </View>
            </SettingItem>
            
            {/* 重置设置 */}
            <TouchableOpacity
              style={[styles.actionButton, styles.resetButton]}
              onPress={handleResetSettings}
            >
              <Icon name="restore" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>重置所有设置</Text>
            </TouchableOpacity>
          </View>
        )}
        
        {/* 关于信息 */}
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>Luma 跑马灯</Text>
          <Text style={styles.aboutVersion}>版本 1.0.0</Text>
          <Text style={styles.aboutDescription}>
            一个具有赛博朋克风格的跑马灯应用，支持自定义文字、动画效果和重力感应交互。
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  backButton: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderRadius: 20,
    padding: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  settingItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.3)',
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  settingTitleContainer: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#CCCCCC',
    marginTop: 2,
  },
  settingContent: {
    marginTop: 8,
  },
  themeOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  themeOption: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  themeOptionActive: {
    borderColor: '#00FFFF',
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
  },
  themeOptionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  switchLabel: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  sliderContainer: {
    marginTop: 8,
  },
  sliderLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.3)',
  },
  advancedToggleText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 12,
  },
  advancedSettings: {
    marginBottom: 16,
  },
  dataStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dataStatsText: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flex: 1,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#00FFFF',
  },
  dangerButton: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    borderColor: '#FF6B6B',
  },
  resetButton: {
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    borderColor: '#FFC107',
    justifyContent: 'center',
    marginTop: 16,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  aboutSection: {
    alignItems: 'center',
    paddingVertical: 32,
    marginTop: 16,
  },
  aboutTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00FFFF',
    marginBottom: 8,
  },
  aboutVersion: {
    fontSize: 16,
    color: '#CCCCCC',
    marginBottom: 16,
  },
  aboutDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});

export default SettingsScreen;