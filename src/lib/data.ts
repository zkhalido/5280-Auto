'use client';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  Firestore,
  query,
  where,
} from 'firebase/firestore';

import {
  setDocumentNonBlocking,
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';

import type { Customer, Vehicle, Job, JobNote } from './types';

// --- Customer Functions ---

export function getCustomersCollection(db: Firestore) {
  return collection(db, 'customers');
}

export function getCustomerDoc(db: Firestore, customerId: string) {
  return doc(db, 'customers', customerId);
}

export async function getCustomers(db: Firestore): Promise<Customer[]> {
  const customersSnapshot = await getDocs(getCustomersCollection(db));
  return customersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
}

export async function getCustomer(db: Firestore, id: string): Promise<Customer | undefined> {
  const docSnap = await getDoc(getCustomerDoc(db, id));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Customer;
  }
  return undefined;
}

export function addCustomer(db: Firestore, customer: Omit<Customer, 'id'>) {
    const newCustomerRef = doc(getCustomersCollection(db));
    const newCustomer = { ...customer, id: newCustomerRef.id };
    addDocumentNonBlocking(getCustomersCollection(db), newCustomer);
    return newCustomer;
}

export function deleteCustomer(db: Firestore, customerId: string) {
    deleteDocumentNonBlocking(getCustomerDoc(db, customerId));
}

// --- Vehicle Functions ---

export function getVehiclesCollection(db: Firestore) {
  return collection(db, 'vehicles');
}

export function getVehicleDoc(db: Firestore, vehicleId: string) {
    return doc(db, 'vehicles', vehicleId);
}

export async function getVehicles(db: Firestore): Promise<Vehicle[]> {
    const vehiclesSnapshot = await getDocs(getVehiclesCollection(db));
    return vehiclesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
}

export async function getVehicle(db: Firestore, id: string): Promise<Vehicle | undefined> {
    const docSnap = await getDoc(getVehicleDoc(db, id));
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Vehicle;
    }
    return undefined;
}

export async function getVehiclesByCustomer(db: Firestore, customerId: string): Promise<Vehicle[]> {
    const q = query(getVehiclesCollection(db), where("customerId", "==", customerId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
}


export function addVehicle(db: Firestore, vehicle: Omit<Vehicle, 'id'>) {
    const newVehicleRef = doc(getVehiclesCollection(db));
    const newVehicle = { ...vehicle, id: newVehicleRef.id };
    addDocumentNonBlocking(getVehiclesCollection(db), newVehicle);
    return newVehicle;
}

export function deleteVehicle(db: Firestore, vehicleId: string) {
    deleteDocumentNonBlocking(getVehicleDoc(db, vehicleId));
}


// --- Job Functions ---

export function getJobsCollection(db: Firestore) {
    return collection(db, 'jobs');
}

export function getJobDoc(db: Firestore, jobId: string) {
    return doc(db, 'jobs', jobId);
}

export async function getJobs(db: Firestore): Promise<Job[]> {
    const jobsSnapshot = await getDocs(getJobsCollection(db));
    return jobsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
}

export async function getJob(db: Firestore, id: string): Promise<Job | undefined> {
    const docSnap = await getDoc(getJobDoc(db, id));
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Job;
    }
    return undefined;
}

export function addJob(db: Firestore, job: Omit<Job, 'id'>) {
    const newJobRef = doc(getJobsCollection(db));
    const newJob = { ...job, id: newJobRef.id };
    addDocumentNonBlocking(getJobsCollection(db), newJob);
    return newJob;
}

export function updateJob(db: Firestore, jobId: string, updatedData: Partial<Job>) {
    updateDocumentNonBlocking(getJobDoc(db, jobId), updatedData);
}

export function deleteJob(db: Firestore, jobId: string) {
    deleteDocumentNonBlocking(getJobDoc(db, jobId));
}

export function addNoteToJob(db: Firestore, jobId: string, notes: JobNote[]) {
    updateDocumentNonBlocking(getJobDoc(db, jobId), { notes });
}
