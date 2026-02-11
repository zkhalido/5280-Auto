'use client';

export type PartLineItem = {
  id: string;
  description: string;
  quantity: number;
  unitCost: number;
};

export type LaborLineItem = {
  id: string;
  description: string;
  hours: number;
  rate: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  vehicleIds: string[];
};

export type Vehicle = {
  id:string;
  make: string;
  model: string;
  year: number;
  vin: string;
  customerId: string;
  serviceHistory: { date: string; service: string; cost: number }[];
};

export type JobNote = {
  id: string;
  author: string;
  note: string;
  createdAt: string;
};

export type Job = {
  id: string;
  vehicleId: string;
  customerId: string;
  description: string;
  assignedTechnician: string;
  technicianAvatarUrl: string;
  status: 'Estimate' | 'In Progress' | 'Completed' | 'Cancelled' | 'Waiting for Parts' | 'Pen Payment';
  parts: PartLineItem[];
  labor: LaborLineItem[];
  createdAt: string;
  notes: JobNote[];
  invoiceId: string;
  taxable: boolean;
  scheduledAt?: string;
};

export type UrgentAction = {
  id: string;
  text: string;
  createdAt: string;
  position: number;
};

export type InspectionItem = {
  category: string;
  name: string;
  status: 'good' | 'attention' | 'urgent';
  notes: string;
};

export type Inspection = {
  id: string;
  customerId: string;
  vehicleId: string;
  technicianName: string;
  inspectionDate: string;
  items: InspectionItem[];
  summaryNotes: string;
  mileage: string;
};

export type BlogPost = {
  id: string;
  title: string;
  body: string;
  imageUrl?: string;
  createdAt: string;
};
