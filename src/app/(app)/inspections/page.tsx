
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
import { PlusCircle, Trash2, FilePenLine, Eye, ArrowUpDown } from 'lucide-react';
import type { Inspection, Customer, Vehicle } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Input } from '@/components/ui/input';
import { CreateInspectionForm } from './_components/create-inspection-form';
import { EditInspectionForm } from './_components/edit-inspection-form';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { INSPECTION_CATEGORIES } from '@/lib/inspection-items';

const SHOP_ADDRESS_KEY = '5280-shop-address';
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const SHOP_PHONE_KEY = '5280-shop-phone';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';

type SortableInspectionKeys = 'customerName' | 'vehicleName' | 'inspectionDate' | 'technicianName';
type SortConfig = { key: SortableInspectionKeys; direction: 'ascending' | 'descending' };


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
  const [sortConfig, setSortConfig] = useState<SortConfig[]>([]);
  const router = useRouter();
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
      customer,
      vehicle,
    };
  };

  const generateAndShowPdf = (inspectionId: string) => {
    try {
      const inspection = inspections?.find(i => i.id === inspectionId);
      if (!inspection) {
        toast({ variant: "destructive", title: "Error", description: "Could not find inspection data." });
        return;
      }
  
      const { customer, vehicle } = getInspectionDetails(inspection);
      if (!customer || !vehicle) {
        toast({ variant: "destructive", title: "Error", description: "Could not find customer or vehicle data." });
        return;
      }

      const doc = new jsPDF();

      const green = [40, 167, 69];
      const yellow = [255, 193, 7];
      const red = [220, 53, 69];
      const black = [0, 0, 0];
      const gray = [52, 58, 64];

      const pageW = doc.internal.pageSize.width;
      const leftMargin = 14;
      const rightMargin = 14;
      const contentWidth = pageW - leftMargin - rightMargin;
      let yPos = 15;

      // --- PDF Header ---
      const text5280 = "5280 ";
      const textAuto = "Auto";
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      const textWidth5280 = doc.getStringUnitWidth(text5280) * doc.getFontSize() / doc.internal.scaleFactor;
      
      doc.setTextColor(...red);
      doc.text(text5280, leftMargin, yPos);
      doc.setTextColor(...black);
      doc.text(textAuto, leftMargin + textWidth5280, yPos);

      yPos += 6;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...black);
      const addressLine1 = shopAddress.split('\n')[0] || '';
      doc.text(`${addressLine1} | ${shopPhone}`, leftMargin, yPos);
      
      yPos += 6;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...black);
      doc.text('Multi-Point Vehicle Inspection', pageW / 2, yPos, { align: 'center' });
      yPos += 8;

      // --- Customer/Vehicle Info Grid ---
      const infoBody = [
          [`Customer Name: ${customer.name}`, `Work Order: ${inspection.id.substring(0, 7)}`, `Mileage: ${inspection.mileage}`],
          [`Year: ${vehicle.year}`, `Make: ${vehicle.make}`, `Model: ${vehicle.model}`],
          [`VIN: ${vehicle.vin}`, `Technician: ${inspection.technicianName}`, `Date: ${new Date(inspection.inspectionDate).toLocaleDateString()}`]
      ];
      autoTable(doc, {
          startY: yPos,
          body: infoBody,
          theme: 'grid',
          styles: { fontSize: 9, cellPadding: 1.5, overflow: 'linebreak', lineColor: black, lineWidth: 0.1, textColor: black },
          columnStyles: { 0: { cellWidth: 'auto' }, 1: { cellWidth: 'auto' }, 2: { cellWidth: 'auto' } }
      });
      yPos = (doc as any).lastAutoTable.finalY + 5;


      // --- Legend ---
      const legendY = yPos;
      const legendBoxSize = 3;
      const legendTextY = legendY + (legendBoxSize / 2) + 1;
      
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...black);
      
      doc.setFillColor(...green);
      doc.rect(leftMargin, legendY, legendBoxSize, legendBoxSize, 'F');
      doc.text('CHECKED AND OKAY AT THIS TIME', leftMargin + 5, legendTextY);
      
      doc.setFillColor(...yellow);
      doc.rect(leftMargin + 65, legendY, legendBoxSize, legendBoxSize, 'F');
      doc.text('MAY REQUIRE FUTURE ATTENTION', leftMargin + 70, legendTextY);
      
      doc.setFillColor(...red);
      doc.rect(leftMargin + 130, legendY, legendBoxSize, legendBoxSize, 'F');
      doc.text('REQUIRES IMMEDIATE ATTENTION', leftMargin + 135, legendTextY);
      yPos += 10;
      
      // --- Main Content ---
      const getItem = (name: string) => inspection.items.find(i => i.name === name) || { status: 'good', notes: '' };

      const createCategoryTable = (title: string, itemNames: string[], startY: number) => {
          const body = itemNames.map(name => [name, '', '', '']);

          autoTable(doc, {
              startY: startY,
              head: [
                  [
                      { content: title, colSpan: 4, styles: { halign: 'left', fillColor: gray, textColor: [255, 255, 255], fontStyle: 'bold', minCellHeight: 5, lineWidth: 0.1, lineColor: black } }
                  ]
              ],
              body: body,
              theme: 'grid',
              styles: { fontSize: 8, cellPadding: 1, overflow: 'linebreak', lineColor: black, lineWidth: 0.1 },
              headStyles: {
                   fontStyle: 'bold',
                   lineColor: black,
                   lineWidth: 0.1,
              },
              columnStyles: {
                  0: { cellWidth: 70, fontStyle: 'bold' },
                  1: { cellWidth: 10, halign: 'center', cellPadding: 0.5 },
                  2: { cellWidth: 10, halign: 'center', cellPadding: 0.5 },
                  3: { cellWidth: 10, halign: 'center', cellPadding: 0.5 },
              },
              didDrawCell: (data) => {
                  if (data.section === 'body' && data.column.index > 0) {
                      const itemName = data.row.raw[0] as string;
                      const status = getItem(itemName).status;
      
                      const columnStatuses = { 1: 'good', 2: 'attention', 3: 'urgent' };
                      const currentColumnStatus = columnStatuses[data.column.index as keyof typeof columnStatuses];
                      
                      data.cell.text = ''; // Clear text
      
                      // Draw the box outline
                      doc.setDrawColor(...black);
                      doc.setLineWidth(0.1);
                      doc.rect(data.cell.x, data.cell.y, data.cell.width, data.cell.height);
      
                      if (status === currentColumnStatus) {
                          const columnFillColors = { 1: green, 2: yellow, 3: red };
                          const fillColor = columnFillColors[data.column.index as keyof typeof columnFillColors];
                          doc.setFillColor(...fillColor);
                          
                          const checkPadding = 0.5;
                          doc.rect(data.cell.x + checkPadding, data.cell.y + checkPadding, data.cell.width - (checkPadding * 2), data.cell.height - (checkPadding * 2), 'F');
                      }
                  } else if (data.section === 'body' && data.column.index === 0) {
                    data.cell.styles.textColor = black;
                  }
              },
              didDrawPage: (data) => { yPos = data.cursor?.y || yPos; }
          });
          return (doc as any).lastAutoTable.finalY;
      };
      
      const mainContentStartY = yPos;

      const leftTableWidth = contentWidth * 0.6;
      const rightNotesX = leftMargin + leftTableWidth + 5;
      const rightNotesWidth = contentWidth - leftTableWidth - 5;

      // --- Draw Headers ---
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...black);
      doc.text("TOPSIDE", leftMargin, mainContentStartY);

      const notesHeaderY = mainContentStartY - 2.5; // Align text baselines
      doc.setFillColor(...gray);
      doc.rect(rightNotesX, notesHeaderY, rightNotesWidth, 7, 'F'); // Notes header gray box
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text("NOTES/COMMENTS", rightNotesX + (rightNotesWidth / 2), notesHeaderY + 5, { align: 'center' });

      // --- Set start Y for the content under headers ---
      const contentTopY = notesHeaderY + 7;

      // --- Draw Left Column (Tables) ---
      let leftColumnY = contentTopY;
      const topsideComponentsCategory = INSPECTION_CATEGORIES.find(c => c.name === 'Topside: Components');
      leftColumnY = createCategoryTable('Components', topsideComponentsCategory?.items || [], leftColumnY);
      leftColumnY += 5;

      const fluidsFiltersCategory = INSPECTION_CATEGORIES.find(c => c.name === 'Topside: Fluids & Filters');
      leftColumnY = createCategoryTable('Fluids & Filters', fluidsFiltersCategory?.items || [], leftColumnY);
      leftColumnY += 8; // Add more spacing

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...black);
      doc.text("BOTTOMSIDE", leftMargin, leftColumnY);
      leftColumnY += 4;
      
      const bottomsideComponentsCategory = INSPECTION_CATEGORIES.find(c => c.name === 'Bottomside: Components');
      leftColumnY = createCategoryTable('Components', bottomsideComponentsCategory?.items || [], leftColumnY);
      leftColumnY += 5;

      const brakesCategory = INSPECTION_CATEGORIES.find(c => c.name === 'Bottomside: Brakes');
      leftColumnY = createCategoryTable('Brakes', brakesCategory?.items || [], leftColumnY);

      const mainContentFinalY = leftColumnY;
      
      // --- Draw Right Column (Notes Box) ---
      const notesBoxY = contentTopY;
      const notesBoxHeight = mainContentFinalY - notesBoxY;
      doc.setDrawColor(...black);
      doc.rect(rightNotesX, notesBoxY, rightNotesWidth, notesBoxHeight);

      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.1);
      const lineHeight = 4.7;
      let lineY = notesBoxY + lineHeight;
      while (lineY < (notesBoxY + notesBoxHeight)) {
          doc.line(rightNotesX + 1, lineY, rightNotesX + rightNotesWidth - 1, lineY);
          lineY += lineHeight;
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...black);
      const allNotes: string[] = [];
      if (inspection.summaryNotes) {
          allNotes.push(`Summary: ${inspection.summaryNotes}`);
      }
      inspection.items.forEach(item => {
          if (item.notes.trim()) {
              allNotes.push(`${item.name}: ${item.notes}`);
          }
      });
      const notesText = doc.splitTextToSize(allNotes.join('\n\n'), rightNotesWidth - 4);
      doc.text(notesText, rightNotesX + 2, notesBoxY + 3);


      const pdfDataUri = doc.output('datauristring');
      const pdfWindow = window.open();
      if (pdfWindow) {
        pdfWindow.document.write(`<iframe width='100%' height='100%' src='${pdfDataUri}'></iframe>`);
        pdfWindow.document.title = `Inspection-${inspection.id.substring(0, 7)}`;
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
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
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
  
  const requestSort = (key: SortableInspectionKeys, isShiftHeld: boolean) => {
    if (!isShiftHeld) {
      // Default single-column sort behavior
      let direction: 'ascending' | 'descending' = 'ascending';
      const currentSort = sortConfig.find(sc => sc.key === key);
      if (currentSort && currentSort.direction === 'ascending') {
        direction = 'descending';
      }
      setSortConfig([{ key, direction }]);
    } else {
      // Multi-column sort behavior
      const existingSortIndex = sortConfig.findIndex(sc => sc.key === key);
      const newSortConfig = [...sortConfig];
      if (existingSortIndex > -1) {
        const currentDirection = newSortConfig[existingSortIndex].direction;
        if (currentDirection === 'ascending') {
          newSortConfig[existingSortIndex].direction = 'descending';
        } else {
          newSortConfig.splice(existingSortIndex, 1);
        }
      } else {
        newSortConfig.push({ key, direction: 'ascending' });
      }
      setSortConfig(newSortConfig);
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
    
    let sortableItems = [...filtered];
    if (sortConfig.length > 0) {
      sortableItems.sort((a, b) => {
        for (const config of sortConfig) {
          const { customerName: aCustomerName, vehicleName: aVehicleName } = getInspectionDetails(a);
          const { customerName: bCustomerName, vehicleName: bVehicleName } = getInspectionDetails(b);
          
          let aValue: any;
          let bValue: any;

          switch (config.key) {
            case 'customerName':
              aValue = aCustomerName;
              bValue = bCustomerName;
              break;
            case 'vehicleName':
              aValue = aVehicleName;
              bValue = bVehicleName;
              break;
            case 'inspectionDate':
              aValue = new Date(a.inspectionDate).getTime();
              bValue = new Date(b.inspectionDate).getTime();
              break;
            case 'technicianName':
              aValue = a.technicianName;
              bValue = b.technicianName;
              break;
          }

          if (aValue < bValue) {
            return config.direction === 'ascending' ? -1 : 1;
          }
          if (aValue > bValue) {
            return config.direction === 'ascending' ? 1 : -1;
          }
        }
        return 0;
      });
    } else {
      // Default sort
      sortableItems.sort((a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime());
    }

    return sortableItems;
  }, [inspections, customers, vehicles, searchQuery, sortConfig]);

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
                  <TableHead>
                    <Button variant="ghost" onClick={(e) => requestSort('customerName', e.shiftKey)}>
                        Customer
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                     <Button variant="ghost" onClick={(e) => requestSort('vehicleName', e.shiftKey)}>
                        Vehicle
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden sm:table-cell">
                    <Button variant="ghost" onClick={(e) => requestSort('inspectionDate', e.shiftKey)}>
                        Date
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    <Button variant="ghost" onClick={(e) => requestSort('technicianName', e.shiftKey)}>
                        Technician
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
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
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => generateAndShowPdf(inspection.id)}>
                           <Eye className="h-4 w-4" />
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
