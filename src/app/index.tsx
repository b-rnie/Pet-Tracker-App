import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { addNewPet, deletePetID, getAllPets, initDatabase, PetWithSpecies } from '../database';

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function HomeScreen() {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [species, setSpecies] = useState('');
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [pets, setPets] = useState<PetWithSpecies[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    try {
      initDatabase();
      loadPets();
    } catch (error) {
      Alert.alert('Error initializing database or loading pets');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPets();
    }, [])
  );

  const loadPets = () => {
    setPets(getAllPets());
  };

  const resetForm = () => {
    setName('');
    setBreed('');
    setSpecies('');
    setBirthDate(null);
    setShowDatePicker(false);
    setShowTimePicker(false);
    setShowForm(false);
  };

  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (selectedDate) {
      setBirthDate(selectedDate);
    }
  };

  const handleAddPet = () => {
    const petName = name.trim();
    const petBreed = breed.trim();
    const petSpecies = species.trim();

    if (!petName || !petBreed || !petSpecies || !birthDate) {
      Alert.alert('Please fill in all fields');
      return;
    }
    
    try {
      const petBirthDate = formatDate(birthDate);
      addNewPet(petName, petBreed, petSpecies, petBirthDate);
      resetForm();
      loadPets();
    } catch (error) {
      Alert.alert('Error adding new pet');
      console.log(`Failed to add pet:`, error)
    }
  };

  const deletePet = (petId: string) => {
    try {
      deletePetID(petId);
      loadPets();
    } catch (error) {
      Alert.alert('Error deleting pet');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Pets</Text>

      {!showForm ? (
        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
          onPress={() => setShowForm(true)}
        >
          <Text style={styles.addButtonText}>Add New Pet</Text>
        </Pressable>
      ) : (
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Pet Name (e.g., Brownie)"
          placeholderTextColor="#a7a7a7"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Species (e.g., Dog)"
          placeholderTextColor="#a7a7a7"
          value={species}
          onChangeText={setSpecies}
        />
        <TextInput
          style={styles.input}
          placeholder="Breed (e.g., Husky)"
          placeholderTextColor="#a7a7a7"
          value={breed}
          onChangeText={setBreed}
        />
        <Pressable
          style={styles.input}
          onPress={() => setShowDatePicker(!showDatePicker)}
        >
          <Text style={{ color: birthDate ? '#000' : '#a7a7a7'}}>
            {birthDate ? `Birth Date: ${formatDate(birthDate)}` : 'Set Birth Date'}
          </Text>
        </Pressable>
        {showDatePicker && (
          <View style={styles.calenderContainer}>
            <DateTimePicker
              value={birthDate || new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          </View>
        )}

        <View style={styles.formButtons}>
          <Pressable
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={resetForm}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.saveButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => {
              handleAddPet();
            }}
          >
            <Text style={styles.addButtonText}>Add Pet</Text>
          </Pressable>
        </View>
      </View>
      )}

      <FlatList
        data={pets}
        keyExtractor={(item) => item.Pet_id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable style ={{ flex: 1 }} onPress={() => router.push(`/pet/${item.Pet_id}`)}>
              <Text style={styles.petName}>
                {item.Pet_name}
              </Text>
              <Text style={styles.petDetails}>
                {item.Pet_breed} • Born: {item.Birth_date}
              </Text>
            </Pressable>

            <Pressable onPress={() => deletePet(item.Pet_id)}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20, paddingTop: 50 }, //Background
  header: { fontSize: 26, fontWeight: 'bold', marginBottom: 15 }, //Title Text
  form: { marginBottom: 20, gap: 10 }, //Distance from add pet to top
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d3cece',
  },
  addButton: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d3cece',
  },
  addButtonText: {
    color: '#000000',
    fontWeight: 'bold',
    fontSize: 16
  },
  formButtons: { 
  flexDirection: 'row',
  gap: 10
 },
  addButtonPressed: { backgroundColor: '#005BB5', opacity: 0.8 },
  buttonPressed: { opacity: 0.8 },
  saveButton: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center'
  },
  cancelButton: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#000000',
    fontWeight: 'bold',
    fontSize: 16
  },
  calenderContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#d3cece',
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  petName: { fontSize: 18, fontWeight: 'bold' },
  petDetails: { fontSize: 14, color: '#555', marginTop: 2 },
  deleteText: { color: '#FF3B30', fontWeight: '600' },
});
