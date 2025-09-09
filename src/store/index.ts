import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from '@reduxjs/toolkit';

import textItemsReducer from './slices/textItemsSlice';
import animationConfigReducer from './slices/animationConfigSlice';
import appStateReducer from './slices/appStateSlice';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['textItems', 'animationConfig'] // 只持久化这些reducer
};

const rootReducer = combineReducers({
  textItems: textItemsReducer,
  animationConfig: animationConfigReducer,
  appState: appStateReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;