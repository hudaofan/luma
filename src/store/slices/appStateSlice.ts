import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AppSettings {
  theme: 'dark' | 'cyberpunk';
  language: 'zh' | 'en';
  autoSave: boolean;
  hapticFeedback: boolean;
  soundEffects: boolean;
  gyroscopeEnabled: boolean;
  exportQuality: 'low' | 'medium' | 'high';
}

export interface AppStateState {
  settings: AppSettings;
  isLoading: boolean;
  error: string | null;
  currentScreen: string;
  orientation: 'portrait' | 'landscape';
  deviceMotion: {
    x: number;
    y: number;
    z: number;
  };
}

const initialState: AppStateState = {
  settings: {
    theme: 'cyberpunk',
    language: 'zh',
    autoSave: true,
    hapticFeedback: true,
    soundEffects: true,
    gyroscopeEnabled: true,
    exportQuality: 'high',
  },
  isLoading: false,
  error: null,
  currentScreen: 'Home',
  orientation: 'portrait',
  deviceMotion: {
    x: 0,
    y: 0,
    z: 0,
  },
};

const appStateSlice = createSlice({
  name: 'appState',
  initialState,
  reducers: {
    updateSettings: (state, action: PayloadAction<Partial<AppSettings>>) => {
      state.settings = {
        ...state.settings,
        ...action.payload,
      };
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setCurrentScreen: (state, action: PayloadAction<string>) => {
      state.currentScreen = action.payload;
    },
    setOrientation: (state, action: PayloadAction<'portrait' | 'landscape'>) => {
      state.orientation = action.payload;
    },
    updateDeviceMotion: (state, action: PayloadAction<{ x: number; y: number; z: number }>) => {
      state.deviceMotion = action.payload;
    },
    resetError: (state) => {
      state.error = null;
    },
  },
});

export const {
  updateSettings,
  setLoading,
  setError,
  setCurrentScreen,
  setOrientation,
  updateDeviceMotion,
  resetError,
} = appStateSlice.actions;

export default appStateSlice.reducer;