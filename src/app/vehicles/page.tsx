'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { getVehicles, getCustomers, getJobs } from '@/lib/data';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Vehicle, Customer, Job } from '@/lib/types';
import { AddVehicleForm } from './_components/add-vehicle-form';

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isAddModalOpen, setAddModalOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const [vehiclesData, customersData, jobsData] = await Promise.all([
        getVehicles(),
        getCustomers(),
        getJobs(),
      ]);
      setVehicles(vehiclesData);
      setCustomers(customersData);
      setJobs(jobsData);
    }
    fetchData();
  }, []);

  const getOwnerName = (ownerId: string) => {
    return customers.find(c => c.id === ownerId)?.name || 'N/A';
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    setVehicles(vehicles.filter(vehicle => vehicle.id !== vehicleId));
    setJobs(jobs.filter(job => job.vehicleId !== vehicleId));
  };
  
  const handleAddVehicle = (newVehicle: Vehicle) => {
    setVehicles(prevVehicles => [newVehicle, ...prevVehicles]);
    // Also update the customer's vehicle list
    setCustomers(prevCustomers => prevCustomers.map(c => 
      c.id === newVehicle.ownerId 
        ? { ...c, vehicleIds: [...c.vehicleIds, newVehicle.id] }
        : c
    ));
  };

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight font-headline">
            Vehicles
          </h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => setAddModalOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Vehicle
            </Button>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Vehicle Database</CardTitle>
            <CardDescription>A list of all customer vehicles.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Make</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead className="hidden md:table-cell">VIN</TableHead>
                  <TableHead className="text-right">Owner</TableHead>
                  <TableHead className="w-[50px] text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicles.map(vehicle => (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">{vehicle.make}</TableCell>
                    <TableCell>{vehicle.model}</TableCell>
                    <TableCell>{vehicle.year}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {vehicle.vin}
                    </TableCell>
                    <TableCell className="text-right">
                      {getOwnerName(vehicle.ownerId)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteVehicle(vehicle.id)}
                        className="text-destructive hover:text-destructive h-8 w-8"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete vehicle</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <AddVehicleForm
        isOpen={isAddModalOpen}
        onOpenChange={setAddModalOpen}
        onVehicleAdded={handleAddVehicle}
        customers={customers}
      />
    </>
  );
}
