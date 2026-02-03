
'use client';
import React, { useState, useMemo } from 'react';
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
import { getInspectionsCollection, getCustomersCollection, getVehiclesCollection, addInspection, deleteInspection, updateInspection } from '@/lib/data';
import { PlusCircle, Trash2, Eye, FilePenLine } from 'lucide-react';
import Link from 'next/link';
import type { Inspection, Customer, Vehicle } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Input } from '@/components/ui/input';
import { CreateInspectionForm } from './_components/create-inspection-form';
import { EditInspectionForm } from './_components/edit-inspection-form';

export default function InspectionsPage() {
  const db = useFirestore();
  const inspectionsCollection = useMemoFirebase(() => db ? getInspectionsCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  const vehiclesCollection = useMemoFirebase(() => db ? getVehiclesCollection(db) : null, [db]);

  const { data: inspections, isLoading: inspectionsLoading } = useCollection<Inspection>(inspectionsCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);
  const { data: vehicles, isLoading: vehiclesLoading } = useCollection<Vehicle>(vehiclesCollection);
  
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');

  const getInspectionDetails = (inspection: Inspection) => {
    const customer = customers?.find(c => c.id === inspection.customerId);
    const vehicle = vehicles?.find(v => v.id === inspection.vehicleId);
    return {
      customerName: customer?.name || 'N/A',
      vehicleName: vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'N/A',
    };
  };

  const handleAddInspection = (newInspection: Omit<Inspection, 'id'>) => {
    if (db) {
      addInspection(db, newInspection);
    }
  };

  const handleEditClick = (inspection: Inspection) => {
    setSelectedInspection(inspection);
    setEditModalOpen(true);
  }

  const handleUpdateInspection = (updatedInspection: Inspection) => {
    if (db) {
      const { id, ...inspectionData } = updatedInspection;
      updateInspection(db, id, inspectionData);
    }
  };

  const handleDeleteInspection = (inspectionId: string) => {
    if (db) {
      deleteInspection(db, inspectionId);
    }
  };
  
  const filteredAndSortedInspections = useMemo(() => {
    if (!inspections) return [];
    const lowercasedQuery = searchQuery.toLowerCase();
    
    const filtered = inspections.filter(inspection => {
      const { customerName, vehicleName } = getInspectionDetails(inspection);
      return (
        customerName.toLowerCase().includes(lowercasedQuery) ||
        vehicleName.toLowerCase().includes(lowercasedQuery) ||
        inspection.id.toLowerCase().includes(lowercasedQuery)
      );
    });
    
    return [...filtered].sort((a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime());
  }, [inspections, customers, vehicles, searchQuery]);

  const paginatedInspections = useMemo(() => {
    const startIndex = page * perPage;
    return filteredAndSortedInspections.slice(startIndex, startIndex + perPage);
  }, [filteredAndSortedInspections, page, perPage]);

  const isLoading = inspectionsLoading || customersLoading || vehiclesLoading;

  return (
    <>
      <div className="flex h-full flex-col space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <h2 className="text-3xl font-bold tracking-tight">Inspections</h2>
          <Button onClick={() => setCreateModalOpen(true)} disabled={isLoading}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Inspection
          </Button>
        </div>
        <Card className="flex flex-col flex-grow">
          <CardHeader>
             <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
               <div>
                  <CardTitle>Inspection History</CardTitle>
                  <CardDescription>Review past vehicle inspections.</CardDescription>
                </div>
                <Input
                    placeholder="Search inspections..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:max-w-xs"
                />
             </div>
          </CardHeader>
          <CardContent className="flex-grow overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead className="hidden sm:table-cell">Date</TableHead>
                  <TableHead className="hidden md:table-cell">Technician</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>}
                {!isLoading && paginatedInspections.map(inspection => {
                  const { customerName, vehicleName } = getInspectionDetails(inspection);
                  return (
                    <TableRow key={inspection.id}>
                      <TableCell className="font-medium">{customerName}</TableCell>
                      <TableCell>{vehicleName}</TableCell>
                      <TableCell className="hidden sm:table-cell">{new Date(inspection.inspectionDate).toLocaleDateString()}</TableCell>
                      <TableCell className="hidden md:table-cell">{inspection.technicianName}</TableCell>
                      <TableCell className="flex justify-end space-x-1">
                        <Button asChild variant="outline" size="icon" className="h-8 w-8">
                          <Link href={`/inspections/${inspection.id}`}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View Inspection</span>
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditClick(inspection)}>
                          <FilePenLine className="h-4 w-4" />
                          <span className="sr-only">Edit Inspection</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteInspection(inspection.id)}
                          className="text-destructive hover:text-destructive h-8 w-8"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete Inspection</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
             <DataTablePagination
                count={filteredAndSortedInspections.length}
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
      <CreateInspectionForm
        isOpen={isCreateModalOpen}
        onOpenChange={setCreateModalOpen}
        onInspectionCreated={handleAddInspection}
        customers={customers || []}
      />
       <EditInspectionForm
        isOpen={isEditModalOpen}
        onOpenChange={setEditModalOpen}
        onInspectionUpdated={handleUpdateInspection}
        inspection={selectedInspection}
        customers={customers || []}
      />
    </>
  );
}
