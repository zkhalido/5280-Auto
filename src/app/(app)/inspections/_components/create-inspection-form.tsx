
'use client';

import { useState, useEffect, useMemo } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Customer, Vehicle, Inspection, InspectionItem } from '@/lib/types';
import { INSPECTION_CATEGORIES } from '@/lib/inspection-items';
import { useFirestore } from '@/firebase';
import { getVehiclesByCustomer } from '@/lib/data';

type CreateInspectionFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onInspectionCreated: (inspection: Omit<Inspection, 'id'>) => void;
  customers: Customer[];
};

const initialItems = INSPECTION_CATEGORIES.flatMap(category => 
  category.items.map(itemName => ({
    category: category.name,
    name: itemName,
    status: 'good' as const,
    notes: ''
  }))
);


export function CreateInspectionForm({ isOpen, onOpenChange, onInspectionCreated, customers }: CreateInspectionFormProps) {
  const db = useFirestore();
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerVehicles, setCustomerVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [technicianName, setTechnicianName] = useState('');
  const [mileage, setMileage] = useState('');
  const [summaryNotes, setSummaryNotes] = useState('');
  const [items, setItems] = useState<InspectionItem[]>(initialItems);

  useEffect(() => {
    if (selectedCustomer && db) {
      getVehiclesByCustomer(db, selectedCustomer).then(setCustomerVehicles);
    } else {
      setCustomerVehicles([]);
    }
    setSelectedVehicle('');
  }, [selectedCustomer, db]);

  useEffect(() => {
    if (isOpen) {
      setSelectedCustomer('');
      setCustomerSearch('');
      setSelectedVehicle('');
      setTechnicianName('');
      setMileage('');
      setSummaryNotes('');
      setItems(initialItems);
    }
  }, [isOpen]);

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
  
  const sortedAndFilteredCustomers = useMemo(() => {
    const filtered = (customers || []).filter(c => 
        c.name.toLowerCase().includes(customerSearch.toLowerCase())
    );
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, [customers, customerSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !selectedVehicle || !technicianName || !mileage) return;

    const newInspection: Omit<Inspection, 'id'> = {
      customerId: selectedCustomer,
      vehicleId: selectedVehicle,
      technicianName,
      mileage,
      inspectionDate: new Date().toISOString(),
      items,
      summaryNotes,
    };
    onInspectionCreated(newInspection);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-4xl h-[90vh] flex flex-col"
        onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('[data-radix-select-content]')) {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Create New Inspection</DialogTitle>
          <DialogDescription>
            Fill out the vehicle inspection checklist below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex-grow flex flex-col gap-4 overflow-hidden">
          <div className="grid md:grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label>Customer</Label>
                 <div className="space-y-2">
                    <Input
                        placeholder="Search for a customer..."
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                    />
                    <Select onValueChange={setSelectedCustomer} value={selectedCustomer}>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a customer" />
                        </SelectTrigger>
                        <SelectContent>
                        {sortedAndFilteredCustomers.map(c => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
             <div className="space-y-2">
              <Label>Vehicle</Label>
              <Select onValueChange={setSelectedVehicle} value={selectedVehicle} disabled={!selectedCustomer}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {customerVehicles.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.year} {v.make} {v.model}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <div className="space-y-2">
                <Label htmlFor="technician">Technician Name</Label>
                <Input id="technician" value={technicianName} onChange={e => setTechnicianName(e.target.value)} required />
             </div>
             <div className="space-y-2">
                <Label htmlFor="mileage">Mileage</Label>
                <Input id="mileage" value={mileage} onChange={e => setMileage(e.target.value)} required placeholder="e.g. 123456" />
             </div>
          </div>
          <ScrollArea className="flex-grow border rounded-md p-4">
             <Accordion type="multiple" defaultValue={INSPECTION_CATEGORIES.map(c => c.name)} className="w-full">
                {INSPECTION_CATEGORIES.map((category, catIndex) => (
                    <AccordionItem value={category.name} key={category.name}>
                        <AccordionTrigger className="text-lg font-semibold">{category.name}</AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-2">
                            {category.items.map((itemName) => {
                                const itemIndex = items.findIndex(i => i.category === category.name && i.name === itemName);
                                const item = items[itemIndex];
                                return (
                                    <div key={itemName} className="space-y-2 p-3 border rounded-md bg-background">
                                        <Label className="font-medium">{itemName}</Label>
                                        <div className="grid md:grid-cols-2 gap-4 items-start">
                                            <RadioGroup
                                                value={item.status}
                                                onValueChange={(value) => handleStatusChange(itemIndex, value as 'good' | 'attention' | 'urgent')}
                                                className="flex space-x-4"
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="good" id={`${item.name}-good`} className="text-green-500 border-green-500" />
                                                    <Label htmlFor={`${item.name}-good`} className="text-green-500">Good</Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="attention" id={`${item.name}-attention`} className="text-yellow-500 border-yellow-500" />
                                                    <Label htmlFor={`${item.name}-attention`} className="text-yellow-500">Attention</Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <RadioGroupItem value="urgent" id={`${item.name}-urgent`} className="text-red-500 border-red-500" />
                                                    <Label htmlFor={`${item.name}-urgent`} className="text-red-500">Urgent</Label>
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
                <Label htmlFor="summary">Summary Notes</Label>
                <Textarea id="summary" placeholder="Overall summary and recommendations..." value={summaryNotes} onChange={e => setSummaryNotes(e.target.value)} />
            </div>
          <DialogFooter>
            <Button type="submit">Save Inspection</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
