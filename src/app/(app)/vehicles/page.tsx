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
import {
  getVehicles,
  getCustomers,
  deleteVehicle,
  addVehicle,
} from '@/lib/data';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';
import type { Vehicle, Customer } from '@/lib/types';
import { AddVehicleForm } from './_components/add-vehicle-form';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getVehiclesCollection, getCustomersCollection } from '@/lib/data';

export default function VehiclesPage() {
  const db = useFirestore();
  const vehiclesCollection = useMemoFirebase(() => db ? getVehiclesCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);

  const { data: vehicles, isLoading: vehiclesLoading } = useCollection<Vehicle>(vehiclesCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);

  const [isAddModalOpen, setAddModalOpen] = useState(false);

  const getOwnerName = (ownerId: string) => {
    return customers?.find(c => c.id === ownerId)?.name || 'N/A';
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    if (db) {
      deleteVehicle(db, vehicleId);
    }
  };
  
  const handleAddVehicle = (newVehicle: Omit<Vehicle, 'id'>) => {
    if (db) {
      addVehicle(db, newVehicle);
    }
  };

  const isLoading = vehiclesLoading || customersLoading;

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">
            Vehicles
          </h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => setAddModalOpen(true)} disabled={isLoading}>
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
                {isLoading && <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>}
                {!isLoading && vehicles?.map(vehicle => (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">{vehicle.make}</TableCell>
                    <TableCell>{vehicle.model}</TableCell>
                    <TableCell>{vehicle.year}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {vehicle.vin}
                    </TableCell>
                    <TableCell className="text-right">
                      {getOwnerName(vehicle.customerId)}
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
        customers={customers || []}
      />
    </>
  );
}
