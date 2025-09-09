## 1.Architecture design

```mermaid
  graph TD
    A[React Native App] --> B[Navigation Layer]
    B --> C[Screen Components]
    C --> D[Cyberpunk UI Components]
    D --> E[Animation Engine]
    C --> F[State Management]
    F --> G[Local Storage]
    E --> H[Reanimated Worklets]
    E --> I[Particle System]
    A --> J[Native Modules]
    J --> K[Gyroscope Sensor]
    J --> L[File System]
    J --> M[GIF Export Module]
    D --> N[Neon Effects Renderer]
    
    subgraph "Presentation Layer"
        B
        C
        D
        N
    end
    
    subgraph "Animation Layer"
        E
        H
        I
    end
    
    subgraph "Business Logic Layer"
        F
    end
    
    subgraph "Data Layer"
        G
    end
    
    subgraph "Native Layer"
        J
        K
        L
        M
    end
```

## 2.Technology Description

- Frontend: React Native@0.72 + TypeScript@5.0 + React Navigation@6
- UI Framework: react-native-paper@5.0 + react-native-vector-icons@10.0
- Animation: react-native-reanimated@3.5 + react-native-gesture-handler@2.12
- Graphics: react-native-svg@13.14 + react-native-skia@0.1.221
- Sensors: expo-sensors@12.5 + react-native-gyroscope@1.0.1
- Effects: react-native-linear-gradient@2.8.3 + react-native-blur@4.3.2
- Export: react-native-share@9.4 + react-native-view-shot@3.8.0
- State Management: @reduxjs/toolkit@1.9 + react-redux@8.1
- Storage: @react-native-async-storage/async-storage@1.19

## 3.Route definitions

| Route    | Purpose           |
| -------- | ----------------- |
| /home    | 主界面滚动播放页，赛博朋克风格的文字滚动展示和底部控制栏 |
| /edit    | 编辑文字页面，文本输入、样式设置和实时预览功能 |
| /library | 我的语录库页面，分类管理已保存的文字条目 |
| /preview | 预览页面，实时预览当前设置的滚动效果和动画 |

## 4.API definitions

### 4.1 Core API

文字条目管理

```typescript
interface TextItem {
  id: string;
  content: string;
  fontSize: number;
  color: string;
  fontFamily: string;
  animationType: 'scroll' | '3d-flip' | 'particle' | 'wave';
  direction: 'left-to-right' | 'right-to-left' | 'top-to-bottom' | 'bottom-to-top';
  speed: number;
  category: string;
  neonEffect: NeonEffectConfig;
  createdAt: Date;
  updatedAt: Date;
}
```

赛博朋克视觉效果配置

```typescript
interface NeonEffectConfig {
  glowIntensity: number;
  glowColor: string;
  shadowBlur: number;
  flickerEnabled: boolean;
  particleCount: number;
}

interface CyberpunkTheme {
  primaryColor: string; // #00ff41
  secondaryColor: string; // #00d4ff
  accentColor: string; // #b300ff
  backgroundColor: string; // #0a0a0a
  gradientColors: string[];
}
```

动画和交互配置

```typescript
interface AnimationConfig {
  type: AnimationType;
  duration: number;
  easing: string;
  loop: boolean;
  direction: AnimationDirection;
  intensity: number;
  gyroscopeEnabled: boolean;
  particleSystem: ParticleConfig;
}

interface ParticleConfig {
  enabled: boolean;
  count: number;
  size: number;
  color: string;
  velocity: number;
  lifespan: number;
}

interface GyroscopeConfig {
  sensitivity: number;
  threshold: number;
  enabled: boolean;
}
```

应用状态和导出功能

```typescript
interface AppState {
  currentText: TextItem | null;
  isPlaying: boolean;
  playbackSpeed: number;
  textLibrary: TextItem[];
  selectedCategory: string;
  animationConfig: AnimationConfig;
  cyberpunkTheme: CyberpunkTheme;
  gyroscopeConfig: GyroscopeConfig;
  exportSettings: ExportSettings;
}

interface ExportSettings {
  format: 'gif' | 'mp4';
  duration: number;
  fps: number;
  quality: 'low' | 'medium' | 'high';
  resolution: { width: number; height: number };
}
```

## 5.Server architecture diagram

```mermaid
graph TD
  A[React Native App] --> B[Redux Store]
  B --> C[Text Management Slice]
  B --> D[Animation Slice]
  B --> E[UI State Slice]
  B --> F[Cyberpunk Theme Slice]
  B --> G[Sensor Slice]
  C --> H[AsyncStorage]
  D --> I[Reanimated Shared Values]
  D --> J[Particle System]
  E --> K[Component State]
  F --> L[Neon Effects Engine]
  G --> M[Gyroscope Handler]
  A --> N[Export Service]
  N --> O[GIF Generator]
  N --> P[View Capture]
  
  subgraph "State Management"
      B
      C
      D
      E
      F
      G
  end
  
  subgraph "Persistence Layer"
      H
  end
  
  subgraph "Animation & Effects Layer"
      I
      J
      L
  end
  
  subgraph "Sensor Layer"
      M
  end
  
  subgraph "Export Layer"
      N
      O
      P
  end
```

## 6.Data model

### 6.1 Data model definition

```mermaid
erDiagram
  TEXT_ITEM {
      string id PK
      string content
      number fontSize
      string color
      string fontFamily
      string animationType
      string direction
      number speed
      string category
      object neonEffect
      datetime createdAt
      datetime updatedAt
  }
  
  CATEGORY {
      string id PK
      string name
      string color
      number order
  }
  
  ANIMATION_PRESET {
      string id PK
      string name
      string type
      object config
      object particleConfig
      boolean isDefault
  }
  
  CYBERPUNK_THEME {
      string id PK
      string name
      string primaryColor
      string secondaryColor
      string accentColor
      string backgroundColor
      array gradientColors
      boolean isActive
  }
  
  EXPORT_HISTORY {
      string id PK
      string textItemId FK
      string format
      number duration
      number fps
      string quality
      object resolution
      string filePath
      datetime createdAt
  }
  
  APP_SETTINGS {
      string id PK
      object gyroscopeConfig
      object exportSettings
      boolean hapticFeedback
      number defaultSpeed
  }
  
  TEXT_ITEM ||--o{ CATEGORY : belongs_to
  TEXT_ITEM ||--o{ ANIMATION_PRESET : uses
  TEXT_ITEM ||--o{ EXPORT_HISTORY : generates
  CYBERPUNK_THEME ||--o{ TEXT_ITEM : applies_to
```

### 6.2 Data Definition Language

数据存储结构和初始化

```typescript
// AsyncStorage Keys
const STORAGE_KEYS = {
  TEXT_LIBRARY: '@luma_text_library',
  CATEGORIES: '@luma_categories',
  APP_SETTINGS: '@luma_settings',
  ANIMATION_PRESETS: '@luma_animation_presets',
  CYBERPUNK_THEMES: '@luma_cyberpunk_themes',
  EXPORT_HISTORY: '@luma_export_history'
};

// 默认赛博朋克主题
const DEFAULT_CYBERPUNK_THEMES = [
  {
    id: '1',
    name: '经典霓虹',
    primaryColor: '#00ff41',
    secondaryColor: '#00d4ff',
    accentColor: '#b300ff',
    backgroundColor: '#0a0a0a',
    gradientColors: ['#1a1a2e', '#16213e', '#0f3460'],
    isActive: true
  },
  {
    id: '2',
    name: '粉紫幻境',
    primaryColor: '#ff0080',
    secondaryColor: '#8000ff',
    accentColor: '#ff4081',
    backgroundColor: '#0d0d0d',
    gradientColors: ['#2d1b69', '#11998e', '#38ef7d'],
    isActive: false
  }
];

// 默认分类数据（使用赛博朋克配色）
const DEFAULT_CATEGORIES = [
  { id: '1', name: '励志', color: '#00ff41', order: 1 },
  { id: '2', name: '歌词', color: '#00d4ff', order: 2 },
  { id: '3', name: '表白', color: '#ff0080', order: 3 },
  { id: '4', name: '日常', color: '#b300ff', order: 4 }
];

// 增强的动画预设（包含粒子系统）
const DEFAULT_ANIMATION_PRESETS = [
  {
    id: '1',
    name: '基础滚动',
    type: 'scroll',
    config: { duration: 3000, easing: 'linear', gyroscopeEnabled: false },
    particleConfig: { enabled: false, count: 0 },
    isDefault: true
  },
  {
    id: '2',
    name: '3D翻转',
    type: '3d-flip',
    config: { duration: 2000, easing: 'ease-in-out', gyroscopeEnabled: true },
    particleConfig: { enabled: true, count: 20, size: 2, color: '#00ff41', velocity: 50, lifespan: 2000 },
    isDefault: false
  },
  {
    id: '3',
    name: '粒子消散',
    type: 'particle',
    config: { duration: 4000, intensity: 0.8, gyroscopeEnabled: false },
    particleConfig: { enabled: true, count: 100, size: 3, color: '#00d4ff', velocity: 80, lifespan: 3000 },
    isDefault: false
  },
  {
    id: '4',
    name: '波浪扭曲',
    type: 'wave',
    config: { duration: 3500, amplitude: 20, gyroscopeEnabled: true },
    particleConfig: { enabled: true, count: 50, size: 1, color: '#b300ff', velocity: 30, lifespan: 4000 },
    isDefault: false
  }
];

// 默认应用设置
const DEFAULT_APP_SETTINGS = {
  defaultSpeed: 1.0,
  hapticFeedback: true,
  gyroscopeConfig: {
    sensitivity: 0.5,
    threshold: 0.1,
    enabled: true
  },
  exportSettings: {
    format: 'gif',
    duration: 5,
    fps: 30,
    quality: 'medium',
    resolution: { width: 1080, height: 1920 }
  }
};

// 初始化数据函数
const initializeDefaultData = async () => {
  try {
    await AsyncStorage.multiSet([
      [STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES)],
      [STORAGE_KEYS.ANIMATION_PRESETS, JSON.stringify(DEFAULT_ANIMATION_PRESETS)],
      [STORAGE_KEYS.CYBERPUNK_THEMES, JSON.stringify(DEFAULT_CYBERPUNK_THEMES)],
      [STORAGE_KEYS.TEXT_LIBRARY, JSON.stringify([])],
      [STORAGE_KEYS.EXPORT_HISTORY, JSON.stringify([])],
      [STORAGE_KEYS.APP_SETTINGS, JSON.stringify(DEFAULT_APP_SETTINGS)]
    ]);
  } catch (error) {
    console.error('Failed to initialize default data:', error);
  }
};

// 霓虹效果默认配置
const DEFAULT_NEON_EFFECT = {
  glowIntensity: 0.8,
  glowColor: '#00ff41',
  shadowBlur: 10,
  flickerEnabled: true,
  particleCount: 30
};
```

