import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AnimationConfig {
  id: string;
  name: string;
  speed: number; // 滚动速度 (1-10)
  direction: 'left' | 'right' | 'up' | 'down';
  easing: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
  pauseOnHover: boolean;
  loop: boolean;
  fadeInOut: boolean;
  glowEffect: boolean;
  particleEffect: boolean;
}

export interface AnimationConfigState {
  configs: AnimationConfig[];
  currentConfig: string;
  isPlaying: boolean;
  volume: number;
}

const initialState: AnimationConfigState = {
  configs: [
    {
      id: 'default',
      name: '默认滚动',
      speed: 5,
      direction: 'left',
      easing: 'linear',
      pauseOnHover: false,
      loop: true,
      fadeInOut: false,
      glowEffect: true,
      particleEffect: false,
    },
    {
      id: 'cyberpunk',
      name: '赛博朋克',
      speed: 3,
      direction: 'left',
      easing: 'ease-in-out',
      pauseOnHover: true,
      loop: true,
      fadeInOut: true,
      glowEffect: true,
      particleEffect: true,
    },
    {
      id: 'fast',
      name: '快速滚动',
      speed: 8,
      direction: 'left',
      easing: 'linear',
      pauseOnHover: false,
      loop: true,
      fadeInOut: false,
      glowEffect: false,
      particleEffect: false,
    }
  ],
  currentConfig: 'default',
  isPlaying: false,
  volume: 0.5,
};

const animationConfigSlice = createSlice({
  name: 'animationConfig',
  initialState,
  reducers: {
    addAnimationConfig: (state, action: PayloadAction<Omit<AnimationConfig, 'id'>>) => {
      const newConfig: AnimationConfig = {
        ...action.payload,
        id: Date.now().toString(),
      };
      state.configs.push(newConfig);
    },
    updateAnimationConfig: (state, action: PayloadAction<{ id: string; updates: Partial<AnimationConfig> }>) => {
      const { id, updates } = action.payload;
      const index = state.configs.findIndex(config => config.id === id);
      if (index !== -1) {
        state.configs[index] = {
          ...state.configs[index],
          ...updates,
        };
      }
    },
    deleteAnimationConfig: (state, action: PayloadAction<string>) => {
      const configId = action.payload;
      if (configId !== 'default') {
        state.configs = state.configs.filter(config => config.id !== configId);
        if (state.currentConfig === configId) {
          state.currentConfig = 'default';
        }
      }
    },
    setCurrentConfig: (state, action: PayloadAction<string>) => {
      state.currentConfig = action.payload;
    },
    setIsPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },
    setVolume: (state, action: PayloadAction<number>) => {
      state.volume = Math.max(0, Math.min(1, action.payload));
    },
  },
});

export const {
  addAnimationConfig,
  updateAnimationConfig,
  deleteAnimationConfig,
  setCurrentConfig,
  setIsPlaying,
  setVolume,
} = animationConfigSlice.actions;

export default animationConfigSlice.reducer;