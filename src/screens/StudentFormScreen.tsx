import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import api from '../services/api';
import { RootStackParamList } from '../navigation/AppNavigator';

const StudentFormScreen: React.FC<StackScreenProps<RootStackParamList, 'StudentForm'>> = ({ route, navigation }) => {
  const student = route.params?.student;
  const [name, setName] = useState(student?.name ?? '');
  const [email, setEmail] = useState(student?.email ?? '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim()) {
      alert('Tous les champs sont obligatoires');
      return;
    }
    setLoading(true);
    try {
      if (student) {
        await api.put(`/students/${student.id}`, { name, email });
      } else {
        await api.post('/students', { name, email });
      }
      navigation.goBack();
    } catch {
      alert('Impossible d\'enregistrer cet étudiant');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Nom" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        <Text>{student ? 'Modifier' : 'Ajouter'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 10 },
  button: { padding: 12, backgroundColor: '#ddd' }
});

export default StudentFormScreen;
