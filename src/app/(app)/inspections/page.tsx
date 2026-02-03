
'use client';
import React, { useState, useMemo, useEffect } from 'react';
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
import { PlusCircle, Trash2, FileText, FilePenLine } from 'lucide-react';
import type { Inspection, Customer, Vehicle } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Input } from '@/components/ui/input';
import { CreateInspectionForm } from './_components/create-inspection-form';
import { EditInspectionForm } from './_components/edit-inspection-form';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useToast } from '@/hooks/use-toast';
import { INSPECTION_CATEGORIES } from '@/lib/inspection-items';

const SHOP_ADDRESS_KEY = '5280-shop-address';
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const SHOP_PHONE_KEY = '5280-shop-phone';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';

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

  const { toast } = useToast();
  const [shopAddress, setShopAddress] = useState(DEFAULT_SHOP_ADDRESS);
  const [shopPhone, setShopPhone] = useState(DEFAULT_SHOP_PHONE);

  useEffect(() => {
    const savedAddress = localStorage.getItem(SHOP_ADDRESS_KEY);
    setShopAddress(savedAddress || DEFAULT_SHOP_ADDRESS);
    const savedPhone = localStorage.getItem(SHOP_PHONE_KEY);
    setShopPhone(savedPhone || DEFAULT_SHOP_PHONE);
  }, []);

  const getInspectionDetails = (inspection: Inspection) => {
    const customer = customers?.find(c => c.id === inspection.customerId);
    const vehicle = vehicles?.find(v => v.id === inspection.vehicleId);
    return {
      customerName: customer?.name || 'N/A',
      vehicleName: vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'N/A',
    };
  };

  const generateAndShowPdf = (inspection: Inspection) => {
    const customer = customers?.find(c => c.id === inspection.customerId);
    const vehicle = vehicles?.find(v => v.id === inspection.vehicleId);

    if (!customer || !vehicle) {
        toast({
            title: "Error",
            description: "Customer or vehicle data not found for this inspection.",
            variant: "destructive"
        });
        return;
    }

    try {
        const doc = new jsPDF();
        const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
        let yPos = 20;

        // --- Header ---
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.text("5280 AUTO", 20, yPos);
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(shopAddress.split('\n'), 20, yPos + 5);

        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("INSPECTION REPORT", 190, yPos, { align: "right" });
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`# ${inspection.id.substring(0, 7).toUpperCase()}`, 190, yPos + 7, { align: "right" });
        doc.text(`Date: ${new Date(inspection.inspectionDate).toLocaleDateString()}`, 190, yPos + 12, { align: "right" });

        yPos += 30;

        // --- Customer & Vehicle Info ---
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("CUSTOMER", 20, yPos);
        doc.setFont("helvetica", "normal");
        doc.text(customer.name, 20, yPos + 5);
        doc.text(customer.phone || 'No phone', 20, yPos + 10);

        doc.setFont("helvetica", "bold");
        doc.text("VEHICLE", 190, yPos, { align: "right" });
        doc.setFont("helvetica", "normal");
        doc.text(`${vehicle.year} ${vehicle.make} ${vehicle.model}`, 190, yPos + 5, { align: "right" });
        doc.text(`VIN: ${vehicle.vin}`, 190, yPos + 10, { align: "right" });

        yPos += 25;

        // --- Inspection Items ---
        const groupedItems = INSPECTION_CATEGORIES.reduce((acc, category) => {
            const items = inspection.items.filter(item => item.category === category.name);
            if (items.length > 0) {
                acc[category.name] = items;
            }
            return acc;
        }, {} as Record<string, typeof inspection.items>);
        
        for (const categoryName in groupedItems) {
            const items = groupedItems[categoryName];

            // Add space before table
            yPos += 5;
            if (yPos > pageHeight - 40) { // check for space
                doc.addPage();
                yPos = 20;
            }

            // Category Header as simple text
            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.text(categoryName, 14, yPos);
            yPos += 6;

            autoTable(doc, {
                startY: yPos,
                head: [['Item', 'Status', 'Notes']],
                body: items.map(item => [item.name, item.status, item.notes || '']),
                theme: 'striped',
                headStyles: { fillColor: [220, 53, 69] },
                styles: { fontSize: 10 },
                columnStyles: {
                  0: { cellWidth: 60 },
                  1: { cellWidth: 25 },
                  2: { cellWidth: 'auto' },
                },
                didDrawPage: (data) => { yPos = data.cursor?.y || yPos },
            });
            yPos = (doc as any).lastAutoTable.finalY;
        }

        // --- Summary Notes ---
        if (inspection.summaryNotes) {
            yPos += 10;
            if (yPos > pageHeight - 40) {
                doc.addPage();
                yPos = 20;
            }
            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.text("Technician Summary", 14, yPos);
            yPos += 7;
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            const summaryLines = doc.splitTextToSize(inspection.summaryNotes, 180);
            doc.text(summaryLines, 14, yPos);
        }

        const pdfDataUri = doc.output('datauristring');
        const newWindow = window.open();
        if (newWindow) {
            newWindow.document.write(`<iframe width='100%' height='100%' src='${pdfDataUri}'></iframe>`);
        } else {
            toast({
                variant: "destructive",
                title: "Pop-up Blocked",
                description: "Your browser blocked the new tab. Please allow pop-ups for this site.",
            });
        }
    } catch (error) {
        console.error("Failed to generate PDF:", error);
        toast({
            variant: "destructive",
            title: "PDF Generation Failed",
            description: "An unexpected error occurred.",
        });
    }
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
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => generateAndShowPdf(inspection)}>
                          <FileText className="h-4 w-4" />
                          <span className="sr-only">Generate PDF</span>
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
