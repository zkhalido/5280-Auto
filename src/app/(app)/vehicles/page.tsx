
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
  deleteVehicle,
  addVehicle,
  updateVehicle,
} from '@/lib/data';
import { PlusCircle, Trash2, FilePenLine } from 'lucide-react';
import { useState, useMemo } from 'react';
import type { Vehicle, Customer } from '@/lib/types';
import { AddVehicleForm } from './_components/add-vehicle-form';
import { EditVehicleForm } from './_components/edit-vehicle-form';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getVehiclesCollection, getCustomersCollection } from '@/lib/data';
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Input } from '@/components/ui/input';

export default function VehiclesPage() {
  const db = useFirestore();
  const vehiclesCollection = useMemoFirebase(() => db ? getVehiclesCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);

  const { data: vehicles, isLoading: vehiclesLoading } = useCollection<Vehicle>(vehiclesCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);

  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleEditClick = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setEditModalOpen(true);
  }

  const handleUpdateVehicle = (updatedVehicle: Vehicle) => {
    if (db) {
      const { id, ...vehicleData } = updatedVehicle;
      updateVehicle(db, id, vehicleData);
    }
  };

  const filteredAndSortedVehicles = useMemo(() => {
    const filtered = (vehicles || []).filter(vehicle => {
      const ownerName = getOwnerName(vehicle.customerId);
      return (
        vehicle.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vehicle.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vehicle.vin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ownerName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
    return [...filtered].sort((a, b) => {
      const makeCompare = a.make.localeCompare(b.make);
      if (makeCompare !== 0) return makeCompare;
      return a.model.localeCompare(b.model);
    });
  }, [vehicles, searchQuery, customers]);

  const paginatedVehicles = useMemo(() => {
    const startIndex = page * perPage;
    return filteredAndSortedVehicles.slice(startIndex, startIndex + perPage);
  }, [filteredAndSortedVehicles, page, perPage]);

  const isLoading = vehiclesLoading || customersLoading;

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
          <h2 className="text-3xl font-bold tracking-tight">
            Vehicles
          </h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => setAddModalOpen(true)} disabled={isLoading} className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Vehicle
            </Button>
          </div>
        </div>
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Vehicle Database</CardTitle>
                <CardDescription>A list of all customer vehicles.</CardDescription>
              </div>
              <Input
                placeholder="Search vehicles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:max-w-xs"
              />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Make</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead className="hidden sm:table-cell">Year</TableHead>
                  <TableHead className="hidden md:table-cell">VIN</TableHead>
                  <TableHead className="text-right">Owner</TableHead>
                  <TableHead className="w-[100px] text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>}
                {!isLoading && paginatedVehicles?.map(vehicle => (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">{vehicle.make}</TableCell>
                    <TableCell>{vehicle.model}</TableCell>
                    <TableCell className="hidden sm:table-cell">{vehicle.year}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {vehicle.vin}
                    </TableCell>
                    <TableCell className="text-right">
                      {getOwnerName(vehicle.customerId)}
                    </TableCell>
                    <TableCell className="flex justify-end space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditClick(vehicle)}
                        className="h-8 w-8"
                      >
                        <FilePenLine className="h-4 w-4" />
                        <span className="sr-only">Edit vehicle</span>
                      </Button>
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
            <DataTablePagination
              count={filteredAndSortedVehicles.length}
              page={page}
              perPage={perPage}
              onPageChange={setPage}
              onPerPageChange={(value) => {
                setPerPage(value);
                setPage(0);
              }}
            />
          </CardContent>
        </Card>
      </div>
      <AddVehicleForm
        isOpen={isAddModalOpen}
        onOpenChange={setAddModalOpen}
        onVehicleAdded={handleAddVehicle}
        customers={customers || []}
      />
      <EditVehicleForm
        isOpen={isEditModalOpen}
        onOpenChange={setEditModalOpen}
        onVehicleUpdated={handleUpdateVehicle}
        vehicle={selectedVehicle}
        customers={customers || []}
      />
    </>
  );
}
