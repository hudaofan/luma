import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from '@react-native-vector-icons/material-design-icons';

// 导入页面组件
import HomeScreen from '../screens/HomeScreen';
import EditScreen from '../screens/EditScreen';
import LibraryScreen from '../screens/LibraryScreen';
import PreviewScreen from '../screens/PreviewScreen';
import SettingsScreen from '../screens/SettingsScreen';

// 导航参数类型定义
export type RootStackParamList = {
  MainTabs: undefined;
  Preview: {
    textId: string;
    animationConfigId: string;
  };
  Edit: {
    textId?: string;
  };
  Settings: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Library: undefined;
  Edit: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createStackNavigator<RootStackParamList>();

// 底部标签导航器
function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Library') {
            iconName = focused ? 'library' : 'library-outline';
          } else if (route.name === 'Edit') {
            iconName = focused ? 'pencil' : 'pencil-outline';
          } else {
            iconName = 'help-circle-outline';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#00FFFF',
        tabBarInactiveTintColor: '#666666',
        tabBarStyle: {
          backgroundColor: '#0A0A0A',
          borderTopColor: '#00FFFF',
          borderTopWidth: 1,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerStyle: {
          backgroundColor: '#0A0A0A',
          borderBottomColor: '#00FFFF',
          borderBottomWidth: 1,
        },
        headerTintColor: '#00FFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ 
          title: '主界面',
          headerShown: false,
        }} 
      />
      <Tab.Screen 
        name="Library" 
        component={LibraryScreen} 
        options={{ 
          title: '语录库',
        }} 
      />
      <Tab.Screen 
        name="Edit" 
        component={EditScreen} 
        options={{ 
          title: '编辑',
        }} 
      />
    </Tab.Navigator>
  );
}

// 主堆栈导航器
function AppNavigator() {
  return (
    <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0A0A0A',
            borderBottomColor: '#00FFFF',
            borderBottomWidth: 1,
          },
          headerTintColor: '#00FFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
          cardStyle: {
            backgroundColor: '#0A0A0A',
          },
        }}
      >
        <Stack.Screen 
          name="MainTabs" 
          component={MainTabNavigator} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Preview" 
          component={PreviewScreen} 
          options={{ 
            title: '预览播放',
            presentation: 'fullScreenModal',
          }}
        />
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen} 
          options={{ 
            title: '设置',
          }}
        />
      </Stack.Navigator>
  );
}

export default AppNavigator;