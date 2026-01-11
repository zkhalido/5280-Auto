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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import type { Job, PartLineItem, LaborLineItem } from '@/lib/types';
import { Trash2, PlusCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';

type EditInvoiceDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  job: Job | null;
  onJobUpdated: (job: Job) => void;
};

const TAX_RATE_KEY = '5280-tax-rate';
const DEFAULT_TAX_RATE = 8;

export function EditInvoiceDialog({ isOpen, onOpenChange, job, onJobUpdated }: EditInvoiceDialogProps) {
  const [parts, setParts] = useState<PartLineItem[]>([]);
  const [labor, setLabor] = useState<LaborLineItem[]>([]);
  const [isTaxable, setIsTaxable] = useState(false);
  const [taxRate, setTaxRate] = useState(DEFAULT_TAX_RATE);
  
  // A flag to track if any changes have been made
  const [hasChanges, setHasChanges] = useState(false);


  useEffect(() => {
    if (job) {
      setParts(job.parts || []);
      setLabor(job.labor || []);
      setIsTaxable(job.taxable || false);
    } else {
      setParts([]);
      setLabor([]);
      setIsTaxable(false);
    }
    
    // Reset change tracking when a new job is loaded
    setHasChanges(false);
    
    if (isOpen) {
      const savedTaxRate = localStorage.getItem(TAX_RATE_KEY);
      setTaxRate(savedTaxRate ? parseFloat(savedTaxRate) : DEFAULT_TAX_RATE);
    }
  }, [job, isOpen]);
  
  if (!job) return null;

  const handlePartChange = (index: number, field: keyof PartLineItem, value: string | number) => {
    const newParts = [...parts];
    if (typeof value === 'string' && (field === 'quantity' || field === 'unitCost')) {
        newParts[index] = { ...newParts[index], [field]: value };
    } else {
        newParts[index] = { ...newParts[index], [field]: value };
    }
    setParts(newParts);
    setHasChanges(true);
  };

  const handleLaborChange = (index: number, field: keyof LaborLineItem, value: string | number) => {
    const newLabor = [...labor];
     if (typeof value === 'string' && (field === 'hours' || field === 'rate')) {
        newLabor[index] = { ...newLabor[index], [field]: value };
    } else {
        newLabor[index] = { ...newLabor[index], [field]: value };
    }
    setLabor(newLabor);
    setHasChanges(true);
  };

  const handleNumericFieldBlur = (
    index: number,
    field: keyof PartLineItem | keyof LaborLineItem,
    value: string,
    type: 'parts' | 'labor'
  ) => {
    const numericValue = parseFloat(value);
    if (isNaN(numericValue) || value.trim() === '') {
      if (type === 'parts') {
        handlePartChange(index, field as keyof PartLineItem, 0);
      } else {
        handleLaborChange(index, field as keyof LaborLineItem, 0);
      }
    } else {
       if (type === 'parts') {
        handlePartChange(index, field as keyof PartLineItem, numericValue);
      } else {
        handleLaborChange(index, field as keyof LaborLineItem, numericValue);
      }
    }
  };
  
  const addPart = () => {
    setParts([...parts, { id: `part_${Date.now()}`, description: '', quantity: 1, unitCost: 0 }]);
    setHasChanges(true);
  };

  const addLabor = () => {
    setLabor([...labor, { id: `labor_${Date.now()}`, description: '', hours: 1, rate: 0 }]);
    setHasChanges(true);
  };

  const removePart = (index: number) => {
    setParts(parts.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const removeLabor = (index: number) => {
    setLabor(labor.filter((_, i) => i !== index));
    setHasChanges(true);
  };
  
  const handleTaxableChange = (checked: boolean) => {
    setIsTaxable(checked);
    setHasChanges(true);
  }
  
  const parseNumericValue = (value: string | number) => {
    if (typeof value === 'string') {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? 0 : parsed;
    }
    return value;
  };
  
  const handleSaveChanges = () => {
    if (!job || !hasChanges) return; // Don't save if there are no changes

    const finalParts = parts.map(p => ({
        ...p,
        quantity: parseNumericValue(p.quantity),
        unitCost: parseNumericValue(p.unitCost)
    }));

    const finalLabor = labor.map(l => ({
        ...l,
        hours: parseNumericValue(l.hours),
        rate: parseNumericValue(l.rate)
    }));
    
    const updatedJob: Job = {
      ...job,
      parts: finalParts,
      labor: finalLabor,
      taxable: isTaxable,
    };
    onJobUpdated(updatedJob);
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!open) { // If dialog is closing
      handleSaveChanges();
    }
    onOpenChange(open);
  }
  
  const partsSubtotal = parts.reduce((total, part) => total + (parseNumericValue(part.quantity) * parseNumericValue(part.unitCost)), 0);
  const laborSubtotal = labor.reduce((total, item) => total + (parseNumericValue(item.hours) * parseNumericValue(item.rate)), 0);
  const taxAmount = isTaxable ? partsSubtotal * (taxRate / 100) : 0;
  const totalCost = partsSubtotal + laborSubtotal + taxAmount;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Edit Invoice for Job #{job.id.substring(0, 7)}</DialogTitle>
          <DialogDescription>
            Add, remove, or edit parts and labor line items. Changes are saved automatically when you close this window.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-grow overflow-y-auto pr-4 space-y-6">
          {/* Parts Section */}
          <div>
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Parts</h3>
                <Button variant="outline" size="sm" onClick={addPart}><PlusCircle className="mr-2 h-4 w-4" /> Add Part</Button>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-[100px]">Qty</TableHead>
                        <TableHead className="w-[120px]">Unit Cost</TableHead>
                        <TableHead className="w-[120px] text-right">Total</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {parts.map((part, index) => (
                        <TableRow key={part.id}>
                            <TableCell><Input value={part.description} onChange={e => handlePartChange(index, 'description', e.target.value)} placeholder="Part description..." /></TableCell>
                            <TableCell>
                                <Input 
                                    type="text" 
                                    value={part.quantity} 
                                    onChange={e => handlePartChange(index, 'quantity', e.target.value)} 
                                    onBlur={e => handleNumericFieldBlur(index, 'quantity', e.target.value, 'parts')}
                                />
                            </TableCell>
                            <TableCell>
                                <Input 
                                    type="text" 
                                    value={part.unitCost} 
                                    onChange={e => handlePartChange(index, 'unitCost', e.target.value)}
                                    onBlur={e => handleNumericFieldBlur(index, 'unitCost', e.target.value, 'parts')}
                                />
                            </TableCell>
                            <TableCell className="text-right">${(parseNumericValue(part.quantity) * parseNumericValue(part.unitCost)).toFixed(2)}</TableCell>
                            <TableCell><Button variant="ghost" size="icon" onClick={() => removePart(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                        </TableRow>
                    ))}
                     {parts.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No parts added.</TableCell></TableRow>}
                </TableBody>
            </Table>
          </div>

          {/* Labor Section */}
           <div>
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Labor</h3>
                <Button variant="outline" size="sm" onClick={addLabor}><PlusCircle className="mr-2 h-4 w-4" /> Add Labor</Button>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-[100px]">Hours</TableHead>
                        <TableHead className="w-[120px]">Rate</TableHead>
                        <TableHead className="w-[120px] text-right">Total</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {labor.map((item, index) => (
                        <TableRow key={item.id}>
                            <TableCell><Input value={item.description} onChange={e => handleLaborChange(index, 'description', e.target.value)} placeholder="Labor description..." /></TableCell>
                            <TableCell>
                                <Input 
                                    type="text" 
                                    value={item.hours} 
                                    onChange={e => handleLaborChange(index, 'hours', e.target.value)} 
                                    onBlur={e => handleNumericFieldBlur(index, 'hours', e.target.value, 'labor')}
                                />
                            </TableCell>
                            <TableCell>
                                <Input 
                                    type="text" 
                                    value={item.rate} 
                                    onChange={e => handleLaborChange(index, 'rate', e.target.value)}
                                    onBlur={e => handleNumericFieldBlur(index, 'rate', e.target.value, 'labor')}
                                />
                            </TableCell>
                            <TableCell className="text-right">${(parseNumericValue(item.hours) * parseNumericValue(item.rate)).toFixed(2)}</TableCell>
                            <TableCell><Button variant="ghost" size="icon" onClick={() => removeLabor(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                        </TableRow>
                    ))}
                    {labor.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No labor items added.</TableCell></TableRow>}
                </TableBody>
            </Table>
          </div>
        </div>
        
        <Separator />
        
        <div className="flex justify-between items-start">
            <div className="flex items-center space-x-2">
                <Checkbox id="taxable" checked={isTaxable} onCheckedChange={(checked) => handleTaxableChange(checked as boolean)} />
                <Label htmlFor="taxable" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Apply Tax to Parts ({taxRate.toFixed(2)}%)
                </Label>
            </div>
            <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Parts Subtotal:</span>
                    <span>${partsSubtotal.toFixed(2)}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Labor Subtotal:</span>
                    <span>${laborSubtotal.toFixed(2)}</span>
                </div>
                {isTaxable && (
                  <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax ({taxRate.toFixed(2)}%):</span>
                      <span>${taxAmount.toFixed(2)}</span>
                  </div>
                )}
                 <div className="flex justify-between font-bold text-lg">
                    <span>Grand Total:</span>
                    <span>${totalCost.toFixed(2)}</span>
                </div>
            </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
