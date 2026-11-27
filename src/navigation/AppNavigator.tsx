import React from 'react';
import { ActivityIndicator } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import RegisterScreen from '../screens/RegisterScreen';
import StudentListScreen from '../screens/StudentListScreen';
import StudentFormScreen from '../screens/StudentFormScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type Student = { id: number; name: string; email: string };
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
  StudentList: undefined;
  StudentForm: { student?: Student } | undefined;
  Profile: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { isAuthenticated, isRestoring } = useAuth();
  if (isRestoring) return <ActivityIndicator />;

  return (
    <Stack.Navigator>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="StudentList" component={StudentListScreen} />
          <Stack.Screen name="StudentForm" component={StudentFormScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
