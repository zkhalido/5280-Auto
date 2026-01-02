import type { Customer, Vehicle, Job } from './types';

const customers: Customer[] = [
  { id: 'cus_1', name: 'John Doe', email: 'john.doe@email.com', phone: '555-0101', avatarUrl: 'https://picsum.photos/seed/1/40/40', vehicleIds: ['veh_1', 'veh_2'] },
  { id: 'cus_2', name: 'Jane Smith', email: 'jane.smith@email.com', phone: '555-0102', avatarUrl: 'https://picsum.photos/seed/2/40/40', vehicleIds: ['veh_3'] },
  { id: 'cus_3', name: 'Sam Wilson', email: 'sam.wilson@email.com', phone: '555-0103', avatarUrl: 'https://picsum.photos/seed/3/40/40', vehicleIds: ['veh_4'] },
  { id: 'cus_4', name: 'Maria Garcia', email: 'maria.garcia@email.com', phone: '555-0104', avatarUrl: 'https://picsum.photos/seed/4/40/40', vehicleIds: ['veh_5'] },
];

const vehicles: Vehicle[] = [
  { id: 'veh_1', make: 'Toyota', model: 'Camry', year: 2021, vin: '1T1BF1FK7K...', ownerId: 'cus_1', serviceHistory: [] },
  { id: 'veh_2', make: 'Ford', model: 'F-150', year: 2020, vin: '1FTFW1E83K...', ownerId: 'cus_1', serviceHistory: [] },
  { id: 'veh_3', make: 'Honda', model: 'Civic', year: 2022, vin: '2HGFB2F53N...', ownerId: 'cus_2', serviceHistory: [] },
  { id: 'veh_4', make: 'Chevrolet', model: 'Silverado', year: 2019, vin: '3GCPCC7D5K...', ownerId: 'cus_3', serviceHistory: [] },
  { id: 'veh_5', make: 'Tesla', model: 'Model 3', year: 2023, vin: '5YJ3E1EA5P...', ownerId: 'cus_4', serviceHistory: [] },
];

const jobs: Job[] = [
  {
    id: 'job_1',
    vehicleId: 'veh_1',
    customerId: 'cus_1',
    description: 'Oil change and tire rotation.',
    assignedTechnician: 'Mike L.',
    technicianAvatarUrl: 'https://picsum.photos/seed/tech1/40/40',
    status: 'Pending Payment',
    partsCost: 45.50,
    laborCost: 75.00,
    createdAt: '2024-06-15',
    notes: [
        { id: 'note_1', author: 'Mike L.', note: 'Customer reported a slight pull to the right. Alignment check recommended.', createdAt: '2024-06-15T10:00:00Z'},
        { id: 'note_2', author: 'Front Desk', note: 'Called customer about alignment, they approved the extra service.', createdAt: '2024-06-15T11:30:00Z'},
        { id: 'note_6', author: 'System', note: 'Status changed from Completed to Pending Payment.', createdAt: '2024-06-16T09:00:00Z'},
    ]
  },
  {
    id: 'job_2',
    vehicleId: 'veh_3',
    customerId: 'cus_2',
    description: 'Brake pad replacement, front and rear.',
    assignedTechnician: 'Sarah P.',
    technicianAvatarUrl: 'https://picsum.photos/seed/tech2/40/40',
    status: 'In Progress',
    partsCost: 200.00,
    laborCost: 250.00,
    createdAt: '2024-07-20',
    notes: [
        { id: 'note_3', author: 'Sarah P.', note: 'Front rotors are warped and need replacement. Waiting for customer approval.', createdAt: '2024-07-20T09:15:00Z'},
    ]
  },
  {
    id: 'job_3',
    vehicleId: 'veh_4',
    customerId: 'cus_3',
    description: 'Diagnostic for check engine light.',
    assignedTechnician: 'Tom H.',
    technicianAvatarUrl: 'https://picsum.photos/seed/tech3/40/40',
    status: 'Waiting for Parts',
    partsCost: 0,
    laborCost: 75.00,
    createdAt: '2024-07-22',
    notes: [
        { id: 'note_4', author: 'Front Desk', note: 'Vehicle dropped off after hours. Keys in drop box.', createdAt: '2024-07-21T19:00:00Z'},
        { id: 'note_7', author: 'Tom H.', note: 'Needs new O2 sensor. Part ordered.', createdAt: '2024-07-22T14:00:00Z'},
        { id: 'note_8', author: 'System', note: 'Status changed from In Progress to Waiting for Parts.', createdAt: '2024-07-22T14:00:01Z'},
    ]
  },
  {
    id: 'job_4',
    vehicleId: 'veh_2',
    customerId: 'cus_1',
    description: 'Annual state inspection.',
    assignedTechnician: 'Mike L.',
    technicianAvatarUrl: 'https://picsum.photos/seed/tech1/40/40',
    status: 'Completed',
    partsCost: 0.00,
    laborCost: 50.00,
    createdAt: '2024-05-10',
    notes: []
  },
  {
    id: 'job_5',
    vehicleId: 'veh_5',
    customerId: 'cus_4',
    description: 'Replace cabin air filter.',
    assignedTechnician: 'Sarah P.',
    technicianAvatarUrl: 'https://picsum.photos/seed/tech2/40/40',
    status: 'Cancelled',
    partsCost: 0.00,
    laborCost: 0.00,
    createdAt: '2024-07-18',
    notes: [
        { id: 'note_5', author: 'Front Desk', note: 'Customer called to cancel, will reschedule next month.', createdAt: '2024-07-18T14:00:00Z'},
    ]
  },
];

// Simulate API delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getCustomers(): Promise<Customer[]> {
  await delay(100);
  return customers;
}

export async function getCustomer(id: string): Promise<Customer | undefined> {
  await delay(100);
  return customers.find(c => c.id === id);
}

export async function getVehicles(): Promise<Vehicle[]> {
  await delay(100);
  return vehicles;
}

export async function getVehicle(id: string): Promise<Vehicle | undefined> {
  await delay(100);
  return vehicles.find(v => v.id === id);
}

export async function getJobs(): Promise<Job[]> {
  await delay(100);
  return jobs;
}

export async function getJob(id: string): Promise<Job | undefined> {
  await delay(100);
  return jobs.find(j => j.id === id);
}
