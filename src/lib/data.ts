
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
  arrayUnion,
  writeBatch,
} from 'firebase/firestore';

import {
  setDocumentNonBlocking,
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';

import type { Customer, Vehicle, Job, JobNote, UrgentAction, Inspection, BlogPost } from './types';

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
    // Use setDoc via the non-blocking helper
    setDocumentNonBlocking(newCustomerRef, newCustomer, { merge: false });
    return newCustomer;
}

export function updateCustomer(db: Firestore, customerId: string, updatedData: Partial<Omit<Customer, 'id'>>) {
    updateDocumentNonBlocking(getCustomerDoc(db, customerId), updatedData);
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

    // Create the vehicle document
    setDocumentNonBlocking(newVehicleRef, newVehicle, { merge: false });

    // Update the customer's vehicleIds array
    const customerRef = getCustomerDoc(db, newVehicle.customerId);
    updateDocumentNonBlocking(customerRef, {
        vehicleIds: arrayUnion(newVehicle.id)
    });

    return newVehicle;
}

export function updateVehicle(db: Firestore, vehicleId: string, updatedData: Partial<Omit<Vehicle, 'id'>>) {
    updateDocumentNonBlocking(getVehicleDoc(db, vehicleId), updatedData);
}

export async function deleteVehicle(db: Firestore, vehicleId: string) {
    const batch = writeBatch(db);
    
    // 1. Delete the vehicle document itself
    const vehicleRef = getVehicleDoc(db, vehicleId);
    batch.delete(vehicleRef);

    // 2. Find and delete all jobs associated with this vehicle
    const jobsQuery = query(getJobsCollection(db), where("vehicleId", "==", vehicleId));
    const jobsSnapshot = await getDocs(jobsQuery);
    jobsSnapshot.forEach(jobDoc => {
        batch.delete(jobDoc.ref);
    });

    // 3. Commit the batch
    await batch.commit().catch(error => {
        console.error("Error deleting vehicle and associated jobs: ", error);
        // Here you might want to handle the error, e.g., by showing a toast
    });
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
    setDocumentNonBlocking(newJobRef, newJob, { merge: false });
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

// --- Urgent Action Functions ---

export function getUrgentActionsCollection(db: Firestore) {
  return collection(db, 'urgentActions');
}

export function getUrgentActionDoc(db: Firestore, actionId: string) {
  return doc(db, 'urgentActions', actionId);
}

export function addUrgentAction(db: Firestore, action: Omit<UrgentAction, 'id' | 'createdAt'>, highestPosition: number) {
  const newActionRef = doc(getUrgentActionsCollection(db));
  const newAction: UrgentAction = {
    ...action,
    id: newActionRef.id,
    createdAt: new Date().toISOString(),
    position: highestPosition + 1,
  };
  setDocumentNonBlocking(newActionRef, newAction, { merge: false });
  return newAction;
}

export function deleteUrgentAction(db: Firestore, actionId: string) {
  deleteDocumentNonBlocking(getUrgentActionDoc(db, actionId));
}

export function updateUrgentActionsOrder(db: Firestore, actions: UrgentAction[]) {
    const batch = writeBatch(db);
    actions.forEach(action => {
        const docRef = getUrgentActionDoc(db, action.id);
        batch.update(docRef, { position: action.position });
    });
    batch.commit().catch(error => {
        console.error("Error updating actions order: ", error);
        // Here you might want to handle the error, e.g., by showing a toast
    });
}

// --- Inspection Functions ---

export function getInspectionsCollection(db: Firestore) {
  return collection(db, 'inspections');
}

export function getInspectionDoc(db: Firestore, inspectionId: string) {
  return doc(db, 'inspections', inspectionId);
}

export function addInspection(db: Firestore, inspection: Omit<Inspection, 'id'>) {
    const newInspectionRef = doc(getInspectionsCollection(db));
    const newInspection = { ...inspection, id: newInspectionRef.id };
    setDocumentNonBlocking(newInspectionRef, newInspection, { merge: false });
    return newInspection;
}

export function updateInspection(db: Firestore, inspectionId: string, updatedData: Partial<Inspection>) {
    updateDocumentNonBlocking(getInspectionDoc(db, inspectionId), updatedData);
}

export function deleteInspection(db: Firestore, inspectionId: string) {
    deleteDocumentNonBlocking(getInspectionDoc(db, inspectionId));
}

// --- Blog Post Functions ---

export function getBlogPostsCollection(db: Firestore) {
  return collection(db, 'blogPosts');
}

export function getBlogPostDoc(db: Firestore, postId: string) {
  return doc(db, 'blogPosts', postId);
}

export function addBlogPost(db: Firestore, post: Omit<BlogPost, 'id' | 'createdAt'>) {
    const newPostRef = doc(getBlogPostsCollection(db));
    const newPost: BlogPost = { 
        ...post, 
        id: newPostRef.id,
        createdAt: new Date().toISOString(),
    };
    setDocumentNonBlocking(newPostRef, newPost, { merge: false });
    return newPost;
}

export function deleteBlogPost(db: Firestore, postId: string) {
    deleteDocumentNonBlocking(getBlogPostDoc(db, postId));
}
