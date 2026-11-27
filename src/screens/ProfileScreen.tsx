import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProfileScreen: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/auth/me')
      .then(response => { if (active) setProfile(response.data.user); })
      .catch(() => { if (active) setError('Impossible de charger le profil'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator /> : null}
      {error ? <Text>{error}</Text> : null}
      <Text>{profile?.name}</Text>
      <Text>{profile?.email}</Text>
      <Text>Rôle : {profile?.role}</Text>
    </View>
  );
};

const styles = StyleSheet.create({ container: { flex: 1, padding: 20 } });

export default ProfileScreen;
