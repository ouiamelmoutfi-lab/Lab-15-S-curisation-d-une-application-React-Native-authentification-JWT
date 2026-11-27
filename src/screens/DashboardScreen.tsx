import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';

const DashboardScreen: React.FC<StackScreenProps<RootStackParamList, 'Dashboard'>> = ({ navigation }) => {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text>Bienvenue, {user?.name}</Text>
      <Text>Rôle : {user?.role}</Text>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('StudentList')}>
        <Text>Étudiants</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Profile')}>
        <Text>Profil</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={logout}>
        <Text>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  button: { padding: 12, backgroundColor: '#ddd', marginTop: 10 }
});

export default DashboardScreen;
