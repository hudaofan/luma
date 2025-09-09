import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  Dimensions,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import Icon from '@react-native-vector-icons/material-design-icons';
import LinearGradient from 'react-native-linear-gradient';

import CyberBackground from '../components/CyberBackground';
import NeonButton from '../components/NeonButton';
import NeonText from '../components/NeonText';
import ScrollingText from '../components/ScrollingText';
import ParticleSystem from '../components/ParticleSystem';
import GlitchText from '../components/GlitchText';

import { RootState } from '../store';
import {
  deleteTextItem,
  setCurrentCategory,
  addCategory,
  deleteCategory,
} from '../store/slices/textItemsSlice';
import { setCurrentScreen } from '../store/slices/appStateSlice';
import TextItemCard from '../components/TextItemCard';

const LibraryScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  
  const { items, categories, currentCategory } = useSelector((state: RootState) => state.textItems);
  const { settings } = useSelector((state: RootState) => state.appState);
  
  const [searchText, setSearchText] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'name'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  useEffect(() => {
    dispatch(setCurrentScreen('Library'));
  }, [dispatch]);
  
  // 过滤和排序文字条目
  const getFilteredAndSortedItems = () => {
    let filteredItems = items.filter(item => {
      const matchesCategory = currentCategory === '全部' || item.category === currentCategory;
      const matchesSearch = searchText === '' || 
        item.text.toLowerCase().includes(searchText.toLowerCase());
      return matchesCategory && matchesSearch;
    });
    
    // 排序
    filteredItems.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        comparison = a.updatedAt - b.updatedAt;
      } else {
        comparison = a.text.localeCompare(b.text);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return filteredItems;
  };
  
  const filteredItems = getFilteredAndSortedItems();
  
  // 删除文字条目
  const handleDeleteItem = (itemId: string, itemText: string) => {
    Alert.alert(
      '确认删除',
      `确定要删除"${itemText.substring(0, 20)}..."吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => dispatch(deleteTextItem(itemId))
        }
      ]
    );
  };
  
  // 编辑文字条目
  const handleEditItem = (itemId: string) => {
    navigation.navigate('Edit', { textId: itemId });
  };
  
  // 预览文字条目
  const handlePreviewItem = (itemId: string) => {
    navigation.navigate('Preview', {
      textId: itemId,
      animationConfigId: 'default',
    });
  };
  
  // 添加新分类
  const handleAddCategory = () => {
    if (!newCategoryName.trim()) {
      Alert.alert('提示', '请输入分类名称');
      return;
    }
    
    if (categories.includes(newCategoryName.trim())) {
      Alert.alert('提示', '该分类已存在');
      return;
    }
    
    dispatch(addCategory(newCategoryName.trim()));
    setNewCategoryName('');
    setShowAddCategory(false);
    Alert.alert('成功', '分类已添加');
  };
  
  // 删除分类
  const handleDeleteCategory = (categoryName: string) => {
    if (categoryName === '默认') {
      Alert.alert('提示', '默认分类不能删除');
      return;
    }
    
    const itemsInCategory = items.filter(item => item.category === categoryName);
    const message = itemsInCategory.length > 0 
      ? `删除分类"${categoryName}"后，该分类下的${itemsInCategory.length}个条目将移动到默认分类。确定继续吗？`
      : `确定要删除分类"${categoryName}"吗？`;
    
    Alert.alert(
      '确认删除',
      message,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            dispatch(deleteCategory(categoryName));
            if (currentCategory === categoryName) {
              dispatch(setCurrentCategory('默认'));
            }
          }
        }
      ]
    );
  };
  
  // 切换排序方式
  const toggleSort = () => {
    if (sortBy === 'date') {
      setSortBy('name');
    } else {
      setSortBy('date');
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    }
  };
  
  const renderTextItem = ({ item }) => (
    <TextItemCard
      item={item}
      onEdit={() => handleEditItem(item.id)}
      onDelete={() => handleDeleteItem(item.id, item.text)}
      onPreview={() => handlePreviewItem(item.id)}
    />
  );
  
  return (
    <View style={styles.container}>
      <CyberBackground />
      <ParticleSystem particleCount={20} />
      
      {/* 顶部标题栏 */}
      <View style={styles.header}>
        <GlitchText text="我的语录库" style={styles.headerTitle} />
        <View style={styles.headerStats}>
          <NeonText style={styles.statsText}>
            共 {items.length} 条语录
          </NeonText>
        </View>
      </View>
      {/* 搜索栏 */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Icon name="magnify" size={20} color="#00FFFF" />
          <TextInput
            style={styles.searchInput}
            value={searchText}
            onChangeText={setSearchText}
            placeholder="搜索文字内容..."
            placeholderTextColor="#666666"
          />
          {searchText !== '' && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Icon name="close" size={20} color="#FF073A" />
            </TouchableOpacity>
          )}
        </View>
        
        <NeonButton
          title=""
          onPress={toggleSort}
          variant="outline"
          size="small"
          icon={sortBy === 'date' ? 'clock-outline' : 'sort-alphabetical-ascending'}
          style={styles.sortButton}
        />
      </View>
      
      {/* 分类标签 */}
      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          data={['全部', ...categories]}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => (
            <NeonButton
              title={item}
              onPress={() => {
                dispatch(setCurrentCategory(item === '全部' ? '默认' : item));
              }}
              variant={currentCategory === (item === '全部' ? '默认' : item) ? 'solid' : 'outline'}
              size="small"
              style={styles.categoryButton}
            />
          )}
        />
        <NeonButton
          title=""
          onPress={() => setShowAddCategory(true)}
          variant="outline"
          size="small"
          icon="plus"
          style={styles.addCategoryButton}
        />
      </View>
      
      {/* 文字条目列表 */}
      <View style={styles.listContainer}>
        {filteredItems.length > 0 ? (
          <FlatList
            data={filteredItems}
            renderItem={renderTextItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          <View style={styles.emptyState}>
            <Icon name="text-box-outline" size={64} color="#00FFFF" style={styles.emptyIcon} />
            <NeonText variant="glow" style={styles.emptyText}>
              {searchText ? '未找到匹配的文字' : '暂无文字内容'}
            </NeonText>
            <NeonText style={styles.emptySubText}>
              {searchText ? '尝试其他关键词' : '点击编辑按钮添加新的文字'}
            </NeonText>
            {!searchText && (
              <NeonButton
                title="创建第一条语录"
                onPress={() => navigation.navigate('Edit')}
                variant="solid"
                icon="plus"
                style={styles.createButton}
              />
            )}
          </View>
        )}
      </View>
      
      {/* 添加分类模态框 */}
      <Modal
        visible={showAddCategory}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddCategory(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <NeonText variant="glow" style={styles.modalTitle}>添加新分类</NeonText>
            <TextInput
              style={styles.modalInput}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              placeholder="输入分类名称"
              placeholderTextColor="#666666"
              autoFocus
            />
            <View style={styles.modalActions}>
              <NeonButton
                title="取消"
                onPress={() => {
                  setShowAddCategory(false);
                  setNewCategoryName('');
                }}
                variant="outline"
                style={styles.modalCancelButton}
              />
              <NeonButton
                title="添加"
                onPress={handleAddCategory}
                variant="solid"
                style={styles.modalConfirmButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  headerStats: {
    alignItems: 'center',
  },
  statsText: {
    fontSize: 14,
    opacity: 0.8,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginRight: 15,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.3)',
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  sortButton: {
    minWidth: 50,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  categoryList: {
    paddingRight: 10,
  },
  categoryButton: {
    marginRight: 10,
  },
  addCategoryButton: {
    minWidth: 50,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    opacity: 0.6,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 14,
    marginBottom: 30,
    textAlign: 'center',
    opacity: 0.7,
  },
  createButton: {
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'rgba(26, 26, 26, 0.95)',
    borderRadius: 16,
    padding: 30,
    width: '85%',
    borderWidth: 2,
    borderColor: '#00FFFF',
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 25,
  },
  modalInput: {
    backgroundColor: 'rgba(0, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#00FFFF',
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 25,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  modalCancelButton: {
    flex: 1,
  },
  modalConfirmButton: {
    flex: 1,
  },
});

export default LibraryScreen;