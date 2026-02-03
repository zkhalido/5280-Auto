
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { Customer, Vehicle, Inspection, InspectionItem } from '@/lib/types';
import { INSPECTION_CATEGORIES } from '@/lib/inspection-items';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { getVehicleDoc, getCustomerDoc } from '@/lib/data';

type EditInspectionFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onInspectionUpdated: (inspection: Inspection) => void;
  inspection: Inspection | null;
  customers: Customer[];
};

export function EditInspectionForm({ isOpen, onOpenChange, onInspectionUpdated, inspection, customers }: EditInspectionFormProps) {
  const db = useFirestore();
  const [technicianName, setTechnicianName] = useState('');
  const [mileage, setMileage] = useState('');
  const [summaryNotes, setSummaryNotes] = useState('');
  const [items, setItems] = useState<InspectionItem[]>([]);

  const customerRef = useMemoFirebase(() => (db && inspection) ? getCustomerDoc(db, inspection.customerId) : null, [db, inspection]);
  const { data: customer } = useDoc<Customer>(customerRef);
  
  const vehicleRef = useMemoFirebase(() => (db && inspection) ? getVehicleDoc(db, inspection.vehicleId) : null, [db, inspection]);
  const { data: vehicle } = useDoc<Vehicle>(vehicleRef);

  useEffect(() => {
    if (inspection) {
      setTechnicianName(inspection.technicianName);
      setSummaryNotes(inspection.summaryNotes);
      setItems(JSON.parse(JSON.stringify(inspection.items))); // Deep copy
      setMileage(inspection.mileage || '');
    }
  }, [inspection, isOpen]);

  const handleStatusChange = (itemIndex: number, status: 'good' | 'attention' | 'urgent') => {
    const newItems = [...items];
    newItems[itemIndex].status = status;
    setItems(newItems);
  };

  const handleNotesChange = (itemIndex: number, notes: string) => {
    const newItems = [...items];
    newItems[itemIndex].notes = notes;
    setItems(newItems);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspection || !technicianName || !mileage) return;

    const updatedInspection: Inspection = {
      ...inspection,
      technicianName,
      mileage,
      items,
      summaryNotes,
    };
    onInspectionUpdated(updatedInspection);
    onOpenChange(false);
  };

  if (!inspection) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Edit Inspection #{inspection.id.substring(0,7)}</DialogTitle>
          <DialogDescription>
            Update the vehicle inspection checklist below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex-grow flex flex-col gap-4 overflow-hidden">
          <div className="grid md:grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label>Customer</Label>
                <Input value={customer?.name || ''} readOnly disabled />
            </div>
             <div className="space-y-2">
              <Label>Vehicle</Label>
              <Input value={vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : ''} readOnly disabled />
            </div>
             <div className="space-y-2">
                <Label htmlFor="technician">Technician Name</Label>
                <Input id="technician" value={technicianName} onChange={e => setTechnicianName(e.target.value)} required />
             </div>
             <div className="space-y-2">
                <Label htmlFor="mileage-edit">Mileage</Label>
                <Input id="mileage-edit" value={mileage} onChange={e => setMileage(e.target.value)} required />
             </div>
          </div>
          <ScrollArea className="flex-grow border rounded-md p-4">
             <Accordion type="multiple" defaultValue={INSPECTION_CATEGORIES.map(c => c.name)} className="w-full">
                {INSPECTION_CATEGORIES.map((category) => (
                    <AccordionItem value={category.name} key={category.name}>
                        <AccordionTrigger className="text-lg font-semibold">{category.name}</AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-2">
                            {items.filter(i => i.category === category.name).map((item) => {
                                const itemIndex = items.findIndex(i => i.name === item.name && i.category === item.category);
                                return (
                                    <div key={item.name} className="space-y-2 p-3 border rounded-md bg-background">
                                        <Label className="font-medium">{item.name}</Label>
                                        <div className="grid md:grid-cols-2 gap-4 items-start">
                                            <RadioGroup
                                                value={item.status}
                                                onValueChange={(value) => handleStatusChange(itemIndex, value as 'good' | 'attention' | 'urgent')}
                                                className="flex space-x-4"
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="good" id={`${item.name}-good-edit`} className="text-green-500 border-green-500" />
                                                    <Label htmlFor={`${item.name}-good-edit`} className="text-green-500">Good</Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="attention" id={`${item.name}-attention-edit`} className="text-yellow-500 border-yellow-500" />
                                                    <Label htmlFor={`${item.name}-attention-edit`} className="text-yellow-500">Attention</Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="urgent" id={`${item.name}-urgent-edit`} className="text-red-500 border-red-500" />
                                                    <Label htmlFor={`${item.name}-urgent-edit`} className="text-red-500">Urgent</Label>
                                                </div>
                                            </RadioGroup>
                                            <Textarea
                                                placeholder="Technician notes..."
                                                value={item.notes}
                                                onChange={e => handleNotesChange(itemIndex, e.target.value)}
                                                rows={1}
                                                className="text-sm"
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </AccordionContent>
                    </AccordionItem>
                ))}
             </Accordion>
          </ScrollArea>
           <div className="space-y-2">
                <Label htmlFor="summary-edit">Summary Notes</Label>
                <Textarea id="summary-edit" placeholder="Overall summary and recommendations..." value={summaryNotes} onChange={e => setSummaryNotes(e.target.value)} />
            </div>
          <DialogFooter>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
