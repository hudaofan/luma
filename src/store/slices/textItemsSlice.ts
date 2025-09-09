import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface TextItem {
  id: string;
  text: string;
  fontSize: number;
  fontColor: string;
  backgroundColor: string;
  category: string;
  createdAt: number;
  updatedAt: number;
}

export interface TextItemsState {
  items: TextItem[];
  categories: string[];
  currentCategory: string;
}

const initialState: TextItemsState = {
  items: [
    {
      id: '1',
      text: '欢迎使用Luma跑马灯',
      fontSize: 24,
      fontColor: '#00FFFF',
      backgroundColor: 'transparent',
      category: '默认',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: '2', 
      text: '赛博朋克风格滚动文字',
      fontSize: 20,
      fontColor: '#FF00FF',
      backgroundColor: 'transparent',
      category: '默认',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
  ],
  categories: ['默认', '工作', '生活', '学习'],
  currentCategory: '默认',
};

const textItemsSlice = createSlice({
  name: 'textItems',
  initialState,
  reducers: {
    addTextItem: (state, action: PayloadAction<Omit<TextItem, 'id' | 'createdAt' | 'updatedAt'>>) => {
      const newItem: TextItem = {
        ...action.payload,
        id: Date.now().toString(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      state.items.push(newItem);
    },
    updateTextItem: (state, action: PayloadAction<{ id: string; updates: Partial<TextItem> }>) => {
      const { id, updates } = action.payload;
      const index = state.items.findIndex(item => item.id === id);
      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...updates,
          updatedAt: Date.now(),
        };
      }
    },
    deleteTextItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    addCategory: (state, action: PayloadAction<string>) => {
      if (!state.categories.includes(action.payload)) {
        state.categories.push(action.payload);
      }
    },
    deleteCategory: (state, action: PayloadAction<string>) => {
      const categoryToDelete = action.payload;
      if (categoryToDelete !== '默认') {
        state.categories = state.categories.filter(cat => cat !== categoryToDelete);
        // 将该分类下的所有条目移动到默认分类
        state.items.forEach(item => {
          if (item.category === categoryToDelete) {
            item.category = '默认';
          }
        });
      }
    },
    setCurrentCategory: (state, action: PayloadAction<string>) => {
      state.currentCategory = action.payload;
    },
  },
});

export const {
  addTextItem,
  updateTextItem,
  deleteTextItem,
  addCategory,
  deleteCategory,
  setCurrentCategory,
} = textItemsSlice.actions;

export default textItemsSlice.reducer;