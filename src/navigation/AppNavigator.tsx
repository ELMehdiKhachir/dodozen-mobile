import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Text } from 'react-native';
import SleepEventsScreen from '../screens/SleepEventsScreen';
import SleepStatsScreen from '../screens/SleepStatsScreen';
import CreateBabyScreen from '../screens/CreateBabyScreen';
import CompareSleepScreen from '../screens/CompareSleepScreen';
import SignupScreen from '../screens/SignupScreen';

import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Main: undefined;
  CreateBaby: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  SleepStats: undefined;
  SleepEvents: undefined;
  CompareSleep: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderTopWidth: 1,
          borderTopColor: 'rgba(0,0,0,0.06)',
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        tabBarActiveTintColor: '#7CB7FF',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Accueil',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>🏠</Text>,
        }}
      />
      <Tab.Screen
        name="SleepEvents"
        component={SleepEventsScreen}
        options={{
          tabBarLabel: 'Événements',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>😴</Text>,
        }}
      />
      <Tab.Screen
        name="SleepStats"
        component={SleepStatsScreen}
        options={{
          tabBarLabel: 'Stats',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>📊</Text>,
        }}
      />
      <Tab.Screen
        name="CompareSleep"
        component={CompareSleepScreen}
        options={{
          tabBarLabel: 'Comparer',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>🔄</Text>,
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="CreateBaby" component={CreateBabyScreen} options={{ title: 'Créer un bébé' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
