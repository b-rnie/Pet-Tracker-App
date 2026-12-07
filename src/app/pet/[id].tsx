import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppointmentWithClinic, PetWithSpecies, Record, addAppointment, addRecord, deleteAppointment, deleteRecord, getPetAppointments, getPetRecords, getSpecPet, updatePet } from '../../database';

function formatDateTime(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${year}-${month}-${day} ${time}`;
}
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function PetDetailsScreen() {
  const {id} = useLocalSearchParams<{id: string}>();
  const router = useRouter();

  const [pet, setPet] = useState<PetWithSpecies | null>(null);
  const [records, setRecords] = useState<Record[]>([]);
  const [appointments, setAppointments] = useState<AppointmentWithClinic[]>([]);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBreed, setEditBreed] = useState('');
  const [editSpecies, setEditSpecies] = useState('');
  const [editBirthDate, setEditBirthDate] = useState<Date>(new Date());
  const [showEditDatePicker, setShowEditDatePicker] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);

  const [recordType, setRecordType] = useState('');
  const [recordDate, setRecordDate] = useState<Date>(new Date());
  const [showRecordPick, setShowRecordPick] = useState(false);
  const [recordValue, setRecordValue] = useState('');
  const [recordNotes, setRecordNotes] = useState('');
  const [recordTime, setRecordTime] = useState(false);

  const [appType, setAppType] = useState('');
  const [appDate, setAppDate] = useState<Date>(new Date());
  const [showAppPick, setShowAppPick] = useState(false);
  const [clinicName, setClinicName] = useState('');
  const [clinicLocation, setClinicLocation] = useState('');
  const [appNotes, setAppNotes] = useState('');
  const [appTime, setAppTime] = useState(false);

  useEffect(() => {
    if (id) {
      loadAllData();
    }
  }, [id]);

  const loadAllData = () => {
    if (!id) {return;}
    setPet(getSpecPet(id));
    setRecords(getPetRecords(id));
    setAppointments(getPetAppointments(id));
  };

  const handleRecordDate = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if(event.type === 'dismissed') {
        setShowRecordPick(false);
        return;
    }
    if(selectedDate) {
      const newDate = new Date(recordDate);
      newDate.setFullYear(selectedDate.getFullYear(),selectedDate.getMonth(),selectedDate.getDate());
      setRecordDate(newDate);
    }
  };
  const handleRecordTime = (event: DateTimePickerEvent, selectedTime?: Date) => {
    if(event.type === 'dismissed') {
      setShowRecordPick(false);
      return;
    }
    if (selectedTime) {
      const newTime = new Date(recordDate);
      newTime.setHours(selectedTime.getHours(),selectedTime.getMinutes(),0,0);;
      setRecordDate(newTime);
    } 
  };

  const handleAppDate = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if(event.type === 'dismissed') {
      setShowAppPick(false);
      return;
    }
    if(selectedDate) {
      const newDate = new Date(recordDate);
      newDate.setFullYear(selectedDate.getFullYear(),selectedDate.getMonth(),selectedDate.getDate());
      setAppDate(newDate);
    }};
  const handleAppTime = (event: DateTimePickerEvent, selectedTime?: Date) => {
    if(event.type === 'dismissed') {
      setShowAppPick(false);
      return;
    }
    if (selectedTime) {
      const newTime = new Date(appDate);
      newTime.setHours(selectedTime.getHours(), selectedTime.getMinutes());
      setAppDate(newTime);
    }
}

  const handleSaveRecord = () => {
    if (!id) { return; }
    if (!recordType.trim() || !recordDate) {
      Alert.alert('Missing Info', 'Please fill in all required fields.');
      return;
    }

    try {
      addRecord(id, recordType, formatDateTime(recordDate), recordValue, recordNotes);
      setRecordType('');
      setRecordValue('');
      setRecordNotes('');
      setShowRecordPick(false);
      setShowRecordForm(false);
      loadAllData();
    } catch (error) {
      Alert.alert('Error', 'Failed to add record.');
    }
  };

  const handleSaveAppointment = () => {
    if (!id) { return; }
    if (!appType.trim() || !appDate || !clinicName.trim() || !clinicLocation.trim()) {
      Alert.alert('Missing Info', 'Please fill in all required fields.');
      return;
    }
    try {
      addAppointment(id, appType, formatDateTime(appDate), clinicName, clinicLocation, appNotes);
      setAppType('');
      setClinicName('');
      setClinicLocation('');
      setAppNotes('');
      setShowAppPick(false);
      setShowAppointmentForm(false);
      loadAllData();
    } catch (error) {
      Alert.alert('Error', 'Failed to add appointment.');
    }
  };

  const openEditModal = () => {
    if (!pet) {return;}
    setEditName(pet.Pet_name);
    setEditBreed(pet.Pet_breed);
    setEditSpecies(pet.Pet_Species);
    const [year, month, day] = pet.Birth_date.split('-').map(Number);
    const newDate = year && month && day ? new Date(year, month -1, day) : new Date();
    setEditBirthDate(newDate);

    setShowEditDatePicker(false);
    setIsEditing(true);
  };

  const handleEditDateChange= (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (event.type === 'dismissed') {
      setShowEditDatePicker(false);
      return;
    }
    if(selectedDate) {
      setEditBirthDate(selectedDate);
    }
  };

  const handleSavePetEdit = () => {
    if (!pet) {return;}

    const newName = editName.trim();
    const newBreed = editBreed.trim();
    const newSpecies = editSpecies.trim();

    if (!editBirthDate) {
      Alert.alert('Please fill in the fields');
    }
    const newBirthDate = editBirthDate;
    try {
      const newFormatDate = formatDate(newBirthDate);
      updatePet(pet.Pet_id, newName, newBreed, newSpecies, newFormatDate);
      setIsEditing(false);
      setShowEditDatePicker(false);
      loadAllData();
    } catch (error) {
      Alert.alert('Failed to updated pet');
    }
  };

  if (!pet) { //No pets check
    return (
      <View style={[styles.container, {padding: 20, paddingTop: 40}]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back to Pets</Text>
        </Pressable>
        <Text style={styles.header}>Pet not found</Text>
      </View>
    );
  }

  return ( //Main Pet Details Screen
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back to Pets</Text>
        </Pressable>

        <View style={styles.profileCard}>
          <View style={styles.titleRow}>
          <Text style = {styles.header}>{pet.Pet_name}</Text>
          <Pressable onPress={openEditModal} hitSlop={8} style={styles.editButton}>
            <Text style={styles.editButtonText}>✏️</Text>
          </Pressable>
          </View>
          <Text style={styles.subText}>
              {pet.Pet_Species} • {pet.Pet_breed} • Born: {pet.Birth_date}
          </Text>
        </View>

        <Modal
          animationType="slide"
          transparent
          visible={isEditing}
          onRequestClose={() => {
            setIsEditing(false);
            setShowEditDatePicker(false);
          }}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.sectionTitle}>Edit Pet</Text>

              <TextInput
                style={styles.input}
                placeholder="Pet Name"
                placeholderTextColor="#a7a7a7"
                value={editName}
                onChangeText={setEditName}
              />
              <TextInput
                style={styles.input}
                placeholder="Species"
                placeholderTextColor="#a7a7a7"
                value={editSpecies}
                onChangeText={setEditSpecies}
              />
              <TextInput
                style={styles.input}
                placeholder="Breed"
                placeholderTextColor="#a7a7a7"
                value={editBreed}
                onChangeText={setEditBreed}
              />

              <Pressable
                style={styles.input}
                onPress={() => setShowEditDatePicker(!showEditDatePicker)}
              >
                <Text style={{ color: editBirthDate ? '#000' : '#a7a7a7' }}>
                  {editBirthDate
                    ? `Birth Date: ${formatDate(editBirthDate)}`
                    : 'Set Birth Date'}
                </Text>
              </Pressable>

              {showEditDatePicker && (
                <View style={styles.calendarContainer}>
                  <DateTimePicker
                    value={editBirthDate || new Date()}
                    mode="date"
                    display="default"
                    maximumDate={new Date()}
                    onChange={handleEditDateChange}
                  />
                </View>
              )}

              <View style={styles.buttonRow}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={() => {
                    setIsEditing(false);
                    setShowEditDatePicker(false);
                  }}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={styles.saveButton}
                  onPress={handleSavePetEdit}
                >
                  <Text style={styles.saveText}>Save</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Text style={styles.sectionTitle}>Records</Text>
        {!showRecordForm ? (
          <Pressable style={styles.primaryButton} onPress={() => setShowRecordForm(true)}>
            <Text style={styles.saveText}>Add Record</Text>
          </Pressable>
        ) : (
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Record Type"
              placeholderTextColor="#999"
              value={recordType}
              onChangeText={setRecordType}
            />
            <Pressable style={styles.input} onPress={() => setShowRecordPick(true)}>
              <Text style={{ color: recordDate ? '#000' : '#999' }}>
                {recordDate ? formatDateTime(recordDate) : 'Set Record Date'}
              </Text>
            </Pressable>

            {showRecordPick && (
              <View style={styles.calendarContainer}>
                <DateTimePicker
                  value={recordDate || new Date()}
                  mode="date"
                  display="default"
                  maximumDate={new Date()}
                  onChange={handleRecordDate}
                />
              </View>
            )}
            {showRecordPick && (
              <View style={styles.calendarContainer}>
                <DateTimePicker
                  value={recordDate || new Date()}
                  mode="time"
                  display="default"
                  onChange={handleRecordTime}
                />
              </View>
            )}

            <TextInput
              style={styles.input}
              placeholder="Value (optional)"
              placeholderTextColor="#999"
              value={recordValue}
              onChangeText={setRecordValue}
            />
            <TextInput
              style={styles.input}
              placeholder="Notes (optional)"
              placeholderTextColor="#999"
              value={recordNotes}
              onChangeText={setRecordNotes}
            />

            <View style={styles.buttonRow}>
              <Pressable style={styles.cancelButton} onPress={() => setShowRecordForm(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={handleSaveRecord}>
                <Text style={styles.saveText}>Save Record</Text>
              </Pressable>
            </View>
          </View>
        )}

        {records.length === 0 ? (
          <Text style={styles.emptyText}>No Records available.</Text>
        ) : (
          records.map((record) => (
            <View key={record.Record_id} style={styles.recordCard}>
              <View style={{ flex: 1}}>
                <Text style={styles.itemTitle}>{record.Record_type} {record.value ? `-${record.value}` : ''}
              </Text>
              <Text style={styles.itemSubText}>Date: {record.Record_date}</Text>
              {record.notes ? <Text style={styles.itemNotes}>Notes: {record.notes}</Text> : null}
            </View>
            <Pressable
              onPress={() => {
                deleteRecord(record.Record_id);
                loadAllData();
              }}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
          ))
        )}
        
        <Text style={styles.sectionTitle}>Appointments</Text>
        {!showAppointmentForm ? (
          <Pressable style={styles.primaryButton} onPress={() => setShowAppointmentForm(true)}>
            <Text style={styles.saveText}>Add Appointment</Text>
          </Pressable>
        ) : (
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Appointment Type"
              placeholderTextColor="#999"
              value={appType}
              onChangeText={setAppType}
            />

            <Pressable style={styles.input} onPress={() => setShowAppPick(true)}>
              <Text style={{ color: appDate ? '#000' : '#999' }}>
                {appDate ? `Appointment Date: ${formatDateTime(appDate)}` : 'Set Appointment Date'}
              </Text>
            </Pressable>

            {showAppPick && (
              <View style={styles.calendarContainer}>
                <DateTimePicker
                  value={appDate || new Date()}
                  mode="date"
                  display="default"
                  onChange={handleAppDate}
                />
              </View>
            )}
            {showAppPick && (
              <View style={styles.calendarContainer}>
                <DateTimePicker
                  value={appDate || new Date()}
                  mode="time"
                  display="default"
                  onChange={handleAppTime}
                />
              </View>
            )}

            <TextInput
              style={styles.input}
              placeholder="Clinic Name"
              placeholderTextColor="#999"
              value={clinicName}
              onChangeText={setClinicName}
            />
            <TextInput
              style={styles.input}
              placeholder="Clinic Location"
              placeholderTextColor="#999"
              value={clinicLocation}
              onChangeText={setClinicLocation}
            />
            <TextInput
              style={styles.input}
              placeholder="Notes (optional)"
              placeholderTextColor="#999"
              value={appNotes}
              onChangeText={setAppNotes}
            />
          
          <View style={styles.buttonRow}>
            <Pressable style={styles.cancelButton} onPress={() => setShowAppointmentForm(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.saveButton} onPress={handleSaveAppointment}>
              <Text style={styles.saveText}>Save Appointment</Text>
            </Pressable>
          </View>
        </View>
      )}

      {appointments.length === 0 ? (
        <Text style={styles.emptyText}>No Appointments scheduled.</Text>
      ) : (
        appointments.map((appointment) => (
          <View key={appointment.Appointment_id} style={styles.recordCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{appointment.App_type}</Text>
              <Text style={styles.itemSubText}> {appointment.App_date} at {appointment.Clinic_Name}, {appointment.Clinic_Location}</Text>
                {appointment.notes ? <Text style={styles.itemNotes}>Notes: {appointment.notes}</Text> : null}
            </View>
            <Pressable
              onPress={() => { deleteAppointment(appointment.Appointment_id); loadAllData(); }}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  backButton: { marginBottom: 12 },
  backButtonText: { color: '#007AFF', fontSize: 16, fontWeight: '600' },
  profileCard: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 10,
    marginBottom: 20,
  },
  header: { fontSize: 26, fontWeight: 'bold', color: '#000' },
  subText: { fontSize: 15, color: '#555', marginTop: 4 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#000', marginBottom: 10 },
  primaryButton: {
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  form: { gap: 10, marginBottom: 15 },
  input: {
    backgroundColor: '#fff',
    color: '#000',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d3cece',
  },
  calendarContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#d3cece',
  },
  buttonRow: { flexDirection: 'row', gap: 10 },
  cancelButton: {
    flex: 1,
    backgroundColor: '#e0e0e0',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelText: { color: '#333', fontWeight: 'bold', fontSize: 16 },
  saveButton: {
    flex: 2,
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyText: { color: '#777', fontStyle: 'italic', marginBottom: 10 },
  recordCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editButton: {},
  editButtonText: {fontSize: 16},
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#a7a7a7',
    padding: 20
  },
  modalCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 20,
    gap: 10
  },
  itemTitle: { fontSize: 16, fontWeight: 'bold', color: '#000' },
  itemSubText: { fontSize: 13, color: '#555', marginTop: 2 },
  itemNotes: { fontSize: 13, color: '#666', marginTop: 4 },
  deleteText: { color: '#FF3B30', fontWeight: '600', marginLeft: 10 },
});