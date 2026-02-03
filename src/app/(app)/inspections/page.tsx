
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
    try {
        const customer = customers?.find(c => c.id === inspection.customerId);
        const vehicle = vehicles?.find(v => v.id === inspection.vehicleId);

        if (!customer || !vehicle) {
            toast({
                title: "Error Generating PDF",
                description: "Could not find customer or vehicle data for this inspection.",
                variant: "destructive",
            });
            return;
        }

        const doc = new jsPDF();

        // Constants for layout
        const pageW = doc.internal.pageSize.width;
        const leftMargin = 14;
        const rightMargin = 14;
        const contentWidth = pageW - leftMargin - rightMargin;
        const leftColX = leftMargin;
        const rightColX = pageW / 2 + 4;
        const colWidth = pageW / 2 - leftMargin - 4;
        let yPos = 15;

        // --- PDF Header ---
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('VISUAL VEHICLE INSPECTION REPORT', pageW / 2, yPos, { align: 'center' });
        yPos += 8;

        // --- Customer/Vehicle Info Grid ---
        autoTable(doc, {
            startY: yPos,
            body: [
                [`Dealer Name: 5280 Auto`, `Technician: ${inspection.technicianName}`],
                [`Customer Name: ${customer.name}`, `Date: ${new Date(inspection.inspectionDate).toLocaleDateString()}`],
                [`Yr./Make/Model: ${vehicle.year} ${vehicle.make} ${vehicle.model}`, `Repair Order #: ${inspection.id.substring(0, 7)}`],
                [`VIN: ${vehicle.vin}`, ''],
            ],
            theme: 'plain',
            styles: { fontSize: 9, cellPadding: 1 },
            columnStyles: { 0: { cellWidth: 'auto' }, 1: { cellWidth: 'auto' } }
        });
        yPos = (doc as any).lastAutoTable.finalY + 5;
        
        // --- Legend ---
        const legendY = yPos;
        const legendBoxSize = 5;
        doc.setFontSize(8);
        
        doc.setFillColor(40, 167, 69); // Green
        doc.rect(leftMargin, legendY, legendBoxSize, legendBoxSize, 'F');
        doc.text('CHECKED AND OKAY', leftMargin + 7, legendY + 4);
        
        doc.setFillColor(255, 193, 7); // Yellow
        doc.rect(leftMargin + 50, legendY, legendBoxSize, legendBoxSize, 'F');
        doc.text('MAY NEED FUTURE ATTENTION', leftMargin + 57, legendY + 4);

        doc.setFillColor(220, 53, 69); // Red
        doc.rect(leftMargin + 110, legendY, legendBoxSize, legendBoxZise, 'F');
        doc.text('REQUIRES IMMEDIATE ATTENTION', leftMargin + 117, legendY + 4);
        yPos += 10;

        // --- Organize Items for Layout ---
        const inspectionLayout = {
            left: [
                { title: 'INTERIOR/EXTERIOR', items: ['Horn', 'Wipers/Washers', 'A/C and Heater Operation', 'Emergency Brake Operation', 'Headlights & Taillights', 'Turn Signals & Hazard Lights', 'Brake Lights', 'Windshield Condition', 'Mirrors / Glass', 'Fuel Tank Cap Gasket', 'Clutch Operation', 'Back-up Lights Left / Right', 'Dash Warning Lights'] },
                { title: 'UNDER VEHICLE', items: ['Exhaust System', 'Steering Components', 'Suspension Components (Shocks/Struts)', 'CV Axles/Boots', 'Inspect Nuts and Bolts on Body Chassis'] },
                { title: 'UNDER HOOD', items: ['Engine Oil', 'Coolant', 'Brake Fluid', 'Power Steering Fluid', 'Transmission Fluid', 'Air Filter', 'Cabin Air Filter', 'Drive Belts', 'Hoses', 'Battery & Terminals'] },
            ],
            right: [
                { title: 'BRAKES', items: ['Front Brake Pads/Shoes', 'Rear Brake Pads/Shoes', 'Brake Rotors/Drums', 'Brake Lines & Hoses'] },
                { title: 'TIRES', items: ['Tire Pressure - Left Front', 'Tire Pressure - Right Front', 'Tire Pressure - Left Rear', 'Tire Pressure - Right Rear', 'Tread Depth - Left Front', 'Tread Depth - Right Front', 'Tread Depth - Left Rear', 'Tread Depth - Right Rear', 'Tire Condition / Wear Pattern'] }
            ]
        };

        const getItem = (name: string) => inspection.items.find(i => i.name === name) || { status: 'good', notes: '' };

        const generateTableForCategory = (title: string, itemNames: string[], startY: number, startX: number) => {
            const body = itemNames.map(name => {
                const item = getItem(name);
                return [item.status, item.name, item.notes];
            });

            autoTable(doc, {
                startY: startY,
                head: [[{ content: title, colSpan: 3, styles: { halign: 'center', fillColor: [52, 58, 64], textColor: 255 } }]],
                body: body,
                columns: [
                    { header: 'Status', dataKey: 0 },
                    { header: 'Item', dataKey: 1 },
                    { header: 'Notes', dataKey: 2 },
                ],
                theme: 'striped',
                margin: { left: startX },
                tableWidth: colWidth,
                styles: { fontSize: 8, cellPadding: 1.5, overflow: 'linebreak' },
                headStyles: { fillColor: [108, 117, 125] },
                columnStyles: {
                    0: { cellWidth: 18, halign: 'center' },
                    1: { cellWidth: 'auto' },
                    2: { cellWidth: 30 },
                },
                willDrawCell: (data) => {
                    if (data.column.index === 0 && data.section === 'body') {
                        const status = data.cell.raw as string;
                        let color: [number, number, number] | null = null;
                        if (status === 'good') color = [40, 167, 69]; // Green
                        else if (status === 'attention') color = [255, 193, 7]; // Yellow
                        else if (status === 'urgent') color = [220, 53, 69]; // Red
                        if (color) {
                            doc.setFillColor(...color);
                            doc.setTextColor(255);
                        }
                    }
                },
                didDrawCell: (data) => {
                    doc.setTextColor(0);
                    doc.setFillColor(255);
                }
            });
            return (doc as any).lastAutoTable.finalY;
        };

        let yLeft = yPos;
        for (const cat of inspectionLayout.left) {
            yLeft = generateTableForCategory(cat.title, cat.items, yLeft, leftColX) + 3;
        }

        let yRight = yPos;
        for (const cat of inspectionLayout.right) {
            yRight = generateTableForCategory(cat.title, cat.items, yRight, rightColX) + 3;
        }

        // --- Comments Footer ---
        let finalY = Math.max(yLeft, yRight);
        if (inspection.summaryNotes) {
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text('COMMENTS / ESTIMATES', leftMargin, finalY + 8);
            
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setDrawColor(150);
            doc.rect(leftMargin, finalY + 10, contentWidth, 30);
            const notesLines = doc.splitTextToSize(inspection.summaryNotes, contentWidth - 4);
            doc.text(notesLines, leftMargin + 2, finalY + 15);
        }

        // --- Open PDF in new tab ---
        const pdfDataUri = doc.output('datauristring');
        const newWindow = window.open();
        if (newWindow) {
            newWindow.document.write(`<iframe width='100%' height='100%' src='${pdfDataUri}'></iframe>`);
            newWindow.document.title = `Inspection-${inspection.id.substring(0, 7)}`;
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
            description: "An unexpected error occurred while creating the PDF.",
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
