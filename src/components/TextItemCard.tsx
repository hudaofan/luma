import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Icon from '@react-native-vector-icons/material-design-icons';
import LinearGradient from 'react-native-linear-gradient';

import NeonText from './NeonText';
import NeonButton from './NeonButton';
import ScrollingText from './ScrollingText';

const { width } = Dimensions.get('window');

interface TextItem {
  id: string;
  text: string;
  fontSize: number;
  fontColor: string;
  backgroundColor: string;
  category: string;
  createdAt: number;
  updatedAt: number;
}

interface TextItemCardProps {
  item: TextItem;
  onEdit: () => void;
  onDelete: () => void;
  onPreview: () => void;
}

const TextItemCard: React.FC<TextItemCardProps> = ({
  item,
  onEdit,
  onDelete,
  onPreview,
}) => {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const truncateText = (text: string, maxLength: number = 50) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPreview} activeOpacity={0.8}>
      <LinearGradient
        colors={['rgba(0, 255, 255, 0.1)', 'rgba(255, 0, 110, 0.1)', 'rgba(131, 56, 236, 0.1)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* 卡片头部 */}
        <View style={styles.header}>
          <View style={styles.categoryContainer}>
            <NeonText style={styles.category}>{item.category}</NeonText>
          </View>
          <NeonText style={styles.date}>{formatDate(item.updatedAt)}</NeonText>
        </View>

        {/* 文字内容预览 */}
        <View style={styles.contentContainer}>
          <ScrollingText
            text={truncateText(item.text)}
            style={[
              styles.previewText,
              {
                fontSize: Math.min(item.fontSize, 18),
                color: item.fontColor,
              },
            ]}
            speed={0.5}
          />
        </View>

        {/* 样式信息 */}
        <View style={styles.styleInfo}>
          <View style={styles.styleItem}>
            <Icon name="format-size" size={16} color="#00FFFF" />
            <NeonText style={styles.styleText}>{item.fontSize}px</NeonText>
          </View>
          <View style={styles.colorPreview}>
            <View
              style={[
                styles.colorDot,
                { backgroundColor: item.fontColor },
              ]}
            />
            <View
              style={[
                styles.colorDot,
                {
                  backgroundColor: item.backgroundColor === 'transparent' 
                    ? '#333333' 
                    : item.backgroundColor,
                  marginLeft: 5,
                },
              ]}
            />
          </View>
        </View>

        {/* 操作按钮 */}
        <View style={styles.actions}>
          <NeonButton
            title=""
            onPress={onEdit}
            variant="outline"
            size="small"
            icon="pencil"
            style={styles.actionButton}
          />
          <NeonButton
            title=""
            onPress={onPreview}
            variant="outline"
            size="small"
            icon="play"
            style={styles.actionButton}
          />
          <NeonButton
            title=""
            onPress={onDelete}
            variant="outline"
            size="small"
            icon="delete"
            style={[styles.actionButton, styles.deleteButton]}
          />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gradient: {
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.3)',
    borderRadius: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  categoryContainer: {
    backgroundColor: 'rgba(0, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00FFFF',
  },
  category: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  date: {
    fontSize: 12,
    opacity: 0.7,
  },
  contentContainer: {
    marginBottom: 15,
    minHeight: 40,
    justifyContent: 'center',
  },
  previewText: {
    lineHeight: 24,
  },
  styleInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 255, 255, 0.2)',
  },
  styleItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  styleText: {
    fontSize: 12,
    marginLeft: 5,
    opacity: 0.8,
  },
  colorPreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  actionButton: {
    minWidth: 45,
    marginHorizontal: 5,
  },
  deleteButton: {
    borderColor: '#FF073A',
  },
});

export default TextItemCard;