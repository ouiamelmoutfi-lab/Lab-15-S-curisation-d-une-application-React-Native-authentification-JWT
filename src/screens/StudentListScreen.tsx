import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, Button, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList, Student } from '../navigation/AppNavigator';

const StudentListScreen: React.FC<StackScreenProps<RootStackParamList, 'StudentList'>> = ({ navigation }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.get('/students')
      .then(response => { if (active) setStudents(response.data); })
      .catch(() => { if (active) setError('Impossible de charger les étudiants'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []));

  const deleteStudent = async (id: number) => {
    if (user?.role !== 'administrateur') return;
    setLoading(true);
    setError('');
    try {
      await api.delete(`/students/${id}`);
      setStudents(students => students.filter(student => student.id !== id));
    } catch {
      setError('Impossible de supprimer cet étudiant');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button title="Ajouter un étudiant" onPress={() => navigation.navigate('StudentForm')} disabled={loading} />
      {loading ? <ActivityIndicator /> : null}
      {error ? <Text>{error}</Text> : null}
      <FlatList
        data={students}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text>{item.name}</Text>
            <Text>{item.email}</Text>
            <Button title="Modifier" onPress={() => navigation.navigate('StudentForm', { student: item })} disabled={loading} />
            {user?.role === 'administrateur' ? (
              <Button title="Supprimer" onPress={() => deleteStudent(item.id)} disabled={loading} />
            ) : null}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  card: { padding: 10, borderBottomWidth: 1, borderColor: '#ccc' }
});

export default StudentListScreen;
