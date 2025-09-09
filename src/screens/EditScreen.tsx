import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  StatusBar,
  Modal,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from '@react-native-vector-icons/material-design-icons';
import Slider from '@react-native-community/slider';

import { RootState } from '../store';
import { addTextItem, updateTextItem } from '../store/slices/textItemsSlice';
import { updateSettings } from '../store/slices/appStateSlice';
import CyberBackground from '../components/CyberBackground';
import NeonButton from '../components/NeonButton';
import NeonText from '../components/NeonText';
import ScrollingText from '../components/ScrollingText';
import ParticleSystem from '../components/ParticleSystem';

const { width } = Dimensions.get('window');

interface RouteParams {
  textId?: string;
}

const EditScreen: React.FC = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();
  
  const { textId } = (route.params as RouteParams) || {};
  const { items, categories } = useSelector((state: RootState) => state.textItems);
  const { settings, currentTextItem } = useSelector((state: RootState) => state.appState);
  const { currentConfig } = useSelector((state: RootState) => state.animationConfig);
  
  // 查找要编辑的文字条目
  const existingItem = textId ? items.find(item => item.id === textId) : null;
  
  // 表单状态
  const [text, setText] = useState(existingItem?.text || '');
  const [fontSize, setFontSize] = useState(existingItem?.fontSize || 24);
  const [fontColor, setFontColor] = useState(existingItem?.fontColor || '#00FFFF');
  const [backgroundColor, setBackgroundColor] = useState(existingItem?.backgroundColor || 'transparent');
  const [category, setCategory] = useState(existingItem?.category || '默认');
  const [showPreview, setShowPreview] = useState(false);
  
  // UI状态
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showCategorySelector, setShowCategorySelector] = useState(false);
  
  // 预设颜色
  const presetColors = [
    '#FFFFFF', '#FF006E', '#8338EC', '#3A86FF', '#06FFA5',
    '#FFBE0B', '#FB5607', '#FF006E', '#8338EC', '#3A86FF',
    '#00F5FF', '#00FF41', '#FF073A', '#FFD60A', '#003566'
  ];
  
  // 如果有当前选中的文本项，加载其数据进行编辑
  useEffect(() => {
    if (currentTextItem && !textId) {
      setText(currentTextItem.text);
      setFontSize(currentTextItem.fontSize);
      setFontColor(currentTextItem.fontColor);
      setBackgroundColor(currentTextItem.backgroundColor);
      setCategory(currentTextItem.category);
    }
  }, [currentTextItem, textId]);
  
  // 保存文字条目
  const saveTextItem = () => {
    if (!text.trim()) {
      Alert.alert('提示', '请输入文字内容');
      return;
    }
    
    const textData = {
      text: text.trim(),
      fontSize,
      fontColor,
      backgroundColor,
      category,
    };
    
    if (existingItem) {
      // 更新现有条目
      dispatch(updateTextItem({
        id: existingItem.id,
        updates: textData,
      }));
      Alert.alert('成功', '文字已更新', [
        { text: '确定', onPress: () => navigation.goBack() }
      ]);
    } else {
      // 创建新条目
      dispatch(addTextItem(textData));
      Alert.alert('成功', '文字已保存', [
        { text: '继续编辑', style: 'cancel' },
        { text: '返回', onPress: () => navigation.goBack() }
      ]);
      // 清空表单
      setText('');
      setFontSize(24);
      setFontColor('#00FFFF');
      setBackgroundColor('transparent');
      setCategory('默认');
    }
  };
  
  // 重置表单
  const handleReset = () => {
    Alert.alert(
      '确认重置',
      '确定要重置所有设置吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '重置',
          style: 'destructive',
          onPress: () => {
            setText(existingItem?.text || '');
            setFontSize(existingItem?.fontSize || 24);
            setFontColor(existingItem?.fontColor || '#00FFFF');
            setBackgroundColor(existingItem?.backgroundColor || 'transparent');
            setCategory(existingItem?.category || '默认');
          }
        }
      ]
    );
  };
  
  // 预览功能
  const handlePreview = () => {
    if (!text.trim()) {
      Alert.alert('提示', '请先输入文字内容');
      return;
    }
    
    const previewData = {
      text: text.trim(),
      fontSize,
      fontColor,
      backgroundColor,
      category,
    };
    
    navigation.navigate('Preview', { textData: previewData });
  };
  
  return (
    <View style={styles.container}>
      <CyberBackground />
      <ParticleSystem particleCount={30} />
      
      {/* 顶部工具栏 */}
      <View style={styles.topBar}>
        <NeonButton
          title="返回"
          onPress={() => navigation.goBack()}
          variant="outline"
          size="small"
          icon="arrow-left"
        />
        <NeonText variant="cyberpunk" style={styles.title}>
          {existingItem ? '编辑文字' : '创建文字'}
        </NeonText>
        <NeonButton
          title="重置"
          onPress={handleReset}
          variant="outline"
          size="small"
          icon="refresh"
        />
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* 文字输入区域 */}
        <View style={styles.section}>
          <NeonText variant="glow" style={styles.sectionTitle}>文字内容</NeonText>
          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={setText}
            placeholder="输入要显示的文字..."
            placeholderTextColor="#666666"
            multiline
            maxLength={200}
          />
          <NeonText style={styles.charCount}>{text.length}/200</NeonText>
        </View>
        
        {/* 字体大小设置 */}
        <View style={styles.section}>
          <NeonText variant="glow" style={styles.sectionTitle}>字体大小: {fontSize}px</NeonText>
          <View style={styles.sliderContainer}>
            <Slider
              style={styles.slider}
              value={fontSize}
              onValueChange={setFontSize}
              minimumValue={12}
              maximumValue={48}
              step={1}
              thumbStyle={styles.sliderThumb}
              trackStyle={styles.sliderTrack}
              minimumTrackTintColor="#00FFFF"
              maximumTrackTintColor="rgba(255,255,255,0.3)"
            />
          </View>
        </View>
        
        {/* 字体颜色设置 */}
        <View style={styles.section}>
          <View style={styles.colorHeader}>
            <NeonText variant="glow" style={styles.sectionTitle}>字体颜色</NeonText>
            <NeonButton
              title="更多"
              onPress={() => setShowColorPicker(true)}
              variant="outline"
              size="small"
            />
          </View>
          <View style={styles.colorGrid}>
            {presetColors.map((color, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  fontColor === color && styles.selectedColor
                ]}
                onPress={() => setFontColor(color)}
              />
            ))}
          </View>
        </View>
        
        {/* 背景颜色设置 */}
        <View style={styles.section}>
          <NeonText variant="glow" style={styles.sectionTitle}>背景颜色</NeonText>
          <View style={styles.colorGrid}>
            {['transparent', '#000000', '#1A1A1A', '#2A2A2A', 'rgba(0,255,255,0.2)', 'rgba(255,0,255,0.2)', 'rgba(255,255,0,0.2)', 'rgba(0,255,0,0.2)'].map((color, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.colorOption,
                  { backgroundColor: color === 'transparent' ? '#333' : color },
                  backgroundColor === color && styles.selectedColor,
                  color === 'transparent' && styles.transparentOption
                ]}
                onPress={() => setBackgroundColor(color)}
              >
                {color === 'transparent' && <NeonText style={styles.transparentText}>透明</NeonText>}
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        {/* 分类选择 */}
        <View style={styles.section}>
          <View style={styles.categoryHeader}>
            <NeonText variant="glow" style={styles.sectionTitle}>分类</NeonText>
            <NeonButton
              title="新建"
              onPress={() => setShowCategorySelector(true)}
              variant="outline"
              size="small"
              icon="plus"
            />
          </View>
          <View style={styles.categoryGrid}>
            {categories.map((cat, index) => (
              <NeonButton
                key={index}
                title={cat}
                onPress={() => setCategory(cat)}
                variant={category === cat ? 'primary' : 'outline'}
                size="small"
                style={styles.categoryButton}
              />
            ))}
          </View>
        </View>
        
        {/* 预览区域 */}
        {text.trim() && (
          <View style={styles.section}>
            <NeonButton
              title={`预览效果 ${showPreview ? '▲' : '▼'}`}
              onPress={() => setShowPreview(!showPreview)}
              variant="outline"
              style={styles.previewToggle}
            />
            
            {showPreview && (
              <View style={styles.previewContainer}>
                <ScrollingText
                  text={text}
                  fontSize={fontSize}
                  fontColor={fontColor}
                  backgroundColor={backgroundColor}
                  speed={50}
                  direction="left"
                  style={styles.previewText}
                />
              </View>
            )}
          </View>
        )}
      </ScrollView>
      
      {/* 底部操作按钮 */}
      <View style={styles.bottomActions}>
        <NeonButton
          title="预览"
          onPress={handlePreview}
          variant="outline"
          icon="eye"
          style={styles.actionButton}
        />
        
        <NeonButton
          title={existingItem ? '更新' : '保存'}
          onPress={saveTextItem}
          variant="primary"
          icon="content-save"
          style={styles.actionButton}
        />
      </View>
      
      {/* 颜色选择器模态框 */}
      <Modal
        visible={showColorPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowColorPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <NeonText variant="cyberpunk" style={styles.modalTitle}>选择颜色</NeonText>
            <View style={styles.extendedColorGrid}>
              {/* 更多颜色选项 */}
              {['#FF0080', '#8000FF', '#0080FF', '#00FF80', '#FF8000', '#FF0040', '#4000FF', '#00FFFF', '#FFFF00', '#FF00FF', '#00FF00', '#FF0000', '#0000FF', '#FFFFFF', '#CCCCCC', '#888888'].map((color, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    fontColor === color && styles.selectedColor
                  ]}
                  onPress={() => {
                    setFontColor(color);
                    setShowColorPicker(false);
                  }}
                />
              ))}
            </View>
            <NeonButton
              title="关闭"
              onPress={() => setShowColorPicker(false)}
              variant="outline"
              style={styles.modalCloseButton}
            />
          </View>
        </View>
      </Modal>
      
      {/* 分类选择器模态框 */}
      <Modal
        visible={showCategorySelector}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategorySelector(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <NeonText variant="cyberpunk" style={styles.modalTitle}>管理分类</NeonText>
            <View style={styles.categoryList}>
              {categories.map((cat, index) => (
                <View key={index} style={styles.categoryItem}>
                  <NeonText>{cat}</NeonText>
                </View>
              ))}
            </View>
            <NeonButton
              title="关闭"
              onPress={() => setShowCategorySelector(false)}
              variant="outline"
              style={styles.modalCloseButton}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.3)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  colorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sliderContainer: {
    paddingHorizontal: 10,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderThumb: {
    backgroundColor: '#00FFFF',
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  sliderTrack: {
    height: 4,
    borderRadius: 2,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#00FFFF',
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  transparentOption: {
    borderWidth: 2,
    borderColor: '#666',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  transparentText: {
    fontSize: 10,
    color: '#666',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    marginRight: 8,
    marginBottom: 8,
  },
  previewToggle: {
    marginBottom: 12,
  },
  previewContainer: {
    height: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00FFFF',
    overflow: 'hidden',
  },
  previewText: {
    flex: 1,
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#00FFFF',
    borderRadius: 8,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#AAAAAA',
    textAlign: 'right',
    marginTop: 4,
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 255, 255, 0.3)',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'rgba(10, 10, 10, 0.95)',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: '#00FFFF',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  extendedColorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    marginBottom: 20,
  },
  modalCloseButton: {
    alignSelf: 'center',
    minWidth: 100,
  },
  categoryList: {
    maxHeight: 200,
    marginBottom: 20,
  },
  categoryItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 255, 0.2)',
  },
});

export default EditScreen;