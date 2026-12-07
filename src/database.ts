import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';
export const db = SQLite.openDatabaseSync('pet_tracker.db');

 export interface Pets {
  Pet_id: string;
  Pet_name: string;
  Pet_breed: string;
  Birth_date: string;
 }

 export interface Breed {
  Pet_Breed: string;
  Pet_Species: string;
 }

 export interface Record {
  Record_id: string;
  Pet_id: string;
  Record_type: string;
  Record_date: string;
  notes: string | null;
  value: string | null;
 }

 export interface Appointment {
  Appointment_id: string;
  Pet_id: string;
  App_type: string;
  App_date: string;
  Clinic_Name: string;
  notes: string | null;
}


export interface Clinic {
  Clinic_Name: string;
  Clinic_Location: string;
}

export interface PetWithSpecies extends Pets {
  Pet_Species: string;
}

export interface AppointmentWithClinic extends Appointment {
  Clinic_Location: string;
}

export function initDatabase() {
  db.execSync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS Pets (
      Pet_id TEXT PRIMARY KEY NOT NULL,
      Pet_name TEXT NOT NULL,
      Pet_breed TEXT NOT NULL,
      Birth_date TEXT NOT NULL,
      FOREIGN KEY (Pet_breed) REFERENCES Breed(Pet_Breed)
    );

      CREATE TABLE IF NOT EXISTS Breed (
      Pet_Breed TEXT PRIMARY KEY NOT NULL UNIQUE,
      Pet_Species TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS Records (
      Record_id TEXT PRIMARY KEY NOT NULL,
      Pet_id TEXT NOT NULL,
      Record_type TEXT NOT NULL,
      Record_date TEXT NOT NULL,
      notes TEXT,
      value TEXT,
      FOREIGN KEY (Pet_id) REFERENCES Pets(Pet_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS Clinics (
      Clinic_Name TEXT PRIMARY KEY NOT NULL,
      Clinic_Location TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS Appointments (
      Appointment_id TEXT PRIMARY KEY NOT NULL,
      Pet_id TEXT NOT NULL,
      App_type TEXT NOT NULL,
      App_date TEXT NOT NULL,
      Clinic_Name TEXT NOT NULL,
      notes TEXT,
      FOREIGN KEY (Pet_id) REFERENCES Pets(Pet_id) ON DELETE CASCADE,
      FOREIGN KEY (Clinic_Name) REFERENCES Clinics(Clinic_Name)
    );
  `);
}

function toUpper(str: string): string {
  return str.trim().toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}


export function addNewPet(name: string, breed: string, species: string, birthDate: string) {
  const newPetId = Crypto.randomUUID();
  const upperBreed = toUpper(breed);
  const upperSpecies = toUpper(species);

  db.runSync(
    `INSERT OR IGNORE INTO Breed (Pet_Breed, Pet_Species) VALUES (?, ?)`,
    [upperBreed, upperSpecies]
  );

  db.runSync(
    `INSERT INTO Pets (Pet_id, Pet_name, Pet_breed, Birth_date) VALUES (?, ?, ?, ?)`,
    [newPetId, name.trim(), upperBreed, birthDate.trim()]
  );

  return newPetId;
}

export function getAllPets(): PetWithSpecies[] {
  return db.getAllSync<PetWithSpecies>(`
    SELECT
      Pets.Pet_id,
      Pets.Pet_name,
      Pets.Pet_breed,
      Pets.Birth_date,
      Breed.Pet_Species
    FROM Pets
    LEFT JOIN Breed ON Pets.Pet_breed = Breed.Pet_Breed
  `);
}

export function getSpecPet(petId: string): PetWithSpecies | null {
  return db.getFirstSync<PetWithSpecies>(
    `SELECT
      Pets.Pet_id,
      Pets.Pet_name,
      Pets.Pet_breed,
      Pets.Birth_date,
      Breed.Pet_Species
    FROM Pets
    LEFT JOIN Breed ON Pets.Pet_breed = Breed.Pet_Breed
    WHERE Pets.Pet_id = ?`,
    [petId]
  );
}

export function updatePet(petId: string, name: string, breed: string, species: string, birthDate: string): void {
  const upperBreed = toUpper(breed);
  const upperSpecies = toUpper(species);

  db.runSync(
    `INSERT OR IGNORE INTO Breed (Pet_Breed, Pet_Species) VALUES (?, ?)`,
    [upperBreed, upperSpecies]
  );

  db.runSync(
    `UPDATE Pets SET Pet_name = ?, Pet_breed = ?, Birth_date = ? WHERE Pet_id = ?`,
    [name.trim(), upperBreed, birthDate.trim(), petId]
  );
}

export function deletePetID(petId: string): void {
  db.runSync(`DELETE FROM Pets WHERE Pet_id = ?`, [petId]);
}

export function addRecord(
  petId: string,
  recordType: string,
  recordDate: string,
  value?: string,
  notes?: string
): string {
  const newRecordId = Crypto.randomUUID();
  db.runSync(
    `INSERT INTO Records (Record_id, Pet_id, Record_type, Record_date, value, notes) VALUES (?, ?, ?, ?, ?, ?)`,
    [newRecordId, petId, recordType.trim(), recordDate.trim(), value?.trim() || null, notes?.trim() || null]
  );
  return newRecordId;
}

export function getPetRecords(petId: string): Record[] {
  return db.getAllSync<Record>(
    `SELECT * FROM Records WHERE Pet_id = ? ORDER BY RECORD_DATE DESC`,
    [petId]
  );
}

export function deleteRecord(recordId: string): void {
  db.runSync(`DELETE FROM Records WHERE Record_id = ?`, [recordId]);
}

export function addAppointment(
  petId: string,
  appType: string,
  appDate: string,
  clinicName: string,
  clinicLocation: string,
  notes?: string
): string {
  const newApptId = Crypto.randomUUID();
  const upperClinicName = toUpper(clinicName);
  const upperClinicLocation = toUpper(clinicLocation);

  db.runSync(
    `INSERT OR IGNORE INTO Clinics (Clinic_Name, Clinic_Location) VALUES (?, ?)`,
    [upperClinicName, upperClinicLocation]
  );

  db.runSync(
    `INSERT INTO Appointments (Appointment_id, Pet_id, App_type, App_date, Clinic_Name, notes) VALUES (?, ?, ?, ?, ?, ?)`,
    [newApptId, petId, appType.trim(), appDate.trim(), upperClinicName, notes?.trim() || null]
  );
  return newApptId;
}

export function getPetAppointments(petId: string): AppointmentWithClinic[] {
  return db.getAllSync<AppointmentWithClinic>(
    `SELECT Appointments.*, Clinics.Clinic_Location
    FROM Appointments
    LEFT JOIN Clinics ON Appointments.Clinic_Name = Clinics.Clinic_Name
    WHERE Pet_id = ?
    ORDER BY App_date DESC`,
    [petId]
  );
}

export function deleteAppointment(appointmentId: string): void {
  db.runSync(`DELETE FROM Appointments WHERE Appointment_id = ?`, [appointmentId]);
}

// export function getDatabaseInfo(): void {
//   console.log('Getting database info...');
//   console.log(`Pets: ${getAllPets().length}`);
//   console.log(`Breeds: ${db.getAllSync<Breed>('SELECT * FROM Breed').length}`);
//   console.log(`Records: ${db.getAllSync<Record>('SELECT * FROM Records').length}`);
//   console.log(`Appointments: ${db.getAllSync<Appointment>('SELECT * FROM Appointments').length}`);
//   console.log(`Clinics: ${db.getAllSync<Clinic>('SELECT * FROM Clinics').length}`);
// }