import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import SleepEventsScreen from '../screens/SleepEventsScreen';
import CreateBabyScreen from '../screens/CreateBabyScreen';

// We assume LoginScreen and HomeScreen exist as they are not to be modified
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  SleepEvents: undefined;
  CreateBaby: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
        <Stack.Screen name="SleepEvents" component={SleepEventsScreen} options={{ title: 'Sleep Events' }} />
        <Stack.Screen name="CreateBaby" component={CreateBabyScreen} options={{ title: 'Create Baby' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
