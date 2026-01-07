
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
import { deleteCustomer, addCustomer, updateCustomer } from '@/lib/data';
import { PlusCircle, Trash2, FilePenLine } from 'lucide-react';
import { useState, useMemo } from 'react';
import type { Customer } from '@/lib/types';
import { AddCustomerForm } from './_components/add-customer-form';
import { EditCustomerForm } from './_components/edit-customer-form';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getCustomersCollection } from '@/lib/data';
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Input } from '@/components/ui/input';

export default function CustomersPage() {
  const db = useFirestore();
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  const { data: customers, isLoading } = useCollection<Customer>(customersCollection);
  
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');

  const handleDeleteCustomer = (customerId: string) => {
    if (db) {
        deleteCustomer(db, customerId);
    }
  };
  
  const handleAddCustomer = (newCustomer: Omit<Customer, 'id'>) => {
    if (db) {
      addCustomer(db, newCustomer);
    }
  };

  const handleEditClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setEditModalOpen(true);
  }

  const handleUpdateCustomer = (updatedCustomer: Customer) => {
    if (db) {
      const { id, ...customerData } = updatedCustomer;
      updateCustomer(db, id, customerData);
    }
  };

  const filteredAndSortedCustomers = useMemo(() => {
    const filtered = (customers || []).filter(customer =>
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }, [customers, searchQuery]);

  const paginatedCustomers = useMemo(() => {
    const startIndex = page * perPage;
    return filteredAndSortedCustomers.slice(startIndex, startIndex + perPage);
  }, [filteredAndSortedCustomers, page, perPage]);

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
          <h2 className="text-3xl font-bold tracking-tight">
            Customers
          </h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => setAddModalOpen(true)} className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Customer
            </Button>
          </div>
        </div>
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Customer List</CardTitle>
                <CardDescription>View and manage all your customers.</CardDescription>
              </div>
              <Input
                placeholder="Search customers..."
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
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="hidden sm:table-cell">Phone</TableHead>
                  <TableHead className="text-right hidden sm:table-cell">Vehicles</TableHead>
                  <TableHead className="w-[100px] text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>}
                {!isLoading && paginatedCustomers?.map(customer => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{customer.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {customer.email}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {customer.phone}
                    </TableCell>
                    <TableCell className="text-right hidden sm:table-cell">
                      {customer.vehicleIds?.length ?? 0}
                    </TableCell>
                    <TableCell className="flex justify-end space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditClick(customer)}
                        className="h-8 w-8"
                      >
                        <FilePenLine className="h-4 w-4" />
                        <span className="sr-only">Edit customer</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteCustomer(customer.id)}
                        className="text-destructive hover:text-destructive h-8 w-8"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete customer</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <DataTablePagination
              count={filteredAndSortedCustomers.length}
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
      <AddCustomerForm 
        isOpen={isAddModalOpen}
        onOpenChange={setAddModalOpen}
        onCustomerAdded={handleAddCustomer}
      />
      <EditCustomerForm
        isOpen={isEditModalOpen}
        onOpenChange={setEditModalOpen}
        onCustomerUpdated={handleUpdateCustomer}
        customer={selectedCustomer}
      />
    </>
  );
}
