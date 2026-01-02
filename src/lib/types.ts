export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  vehicleIds: string[];
};

export type Vehicle = {
  id: string;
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
  status: 'In Progress' | 'Completed' | 'Cancelled' | 'Waiting for Parts' | 'Pending Payment';
  partsCost: number;
  laborCost: number;
  createdAt: string;
  notes: JobNote[];
};

export type UrgentAction = {
  id: string;
  text: string;
  createdAt: string;
  position: number;
};
