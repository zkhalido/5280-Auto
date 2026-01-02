'use client';

import { useState } from 'react';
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
import { lookupPartNumber } from '@/ai/flows/lookup-part-number';
import { Loader2, AlertTriangle, BookCopy, Wrench } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type LookupPartNumberDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

type LookupResult = {
    partNumber: string;
    notes: string;
}

export function LookupPartNumberDialog({ isOpen, onOpenChange }: LookupPartNumberDialogProps) {
  const [vehicle, setVehicle] = useState('');
  const [partDescription, setPartDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle || !partDescription) return;

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await lookupPartNumber({
        vehicle,
        partDescription,
      });
      setResult(response);
    } catch (err) {
      console.error(err);
      setError('Failed to look up part number. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Reset state when closing
      setVehicle('');
      setPartDescription('');
      setResult(null);
      setError(null);
      setIsLoading(false);
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Look Up Part Number</DialogTitle>
          <DialogDescription>
            Use AI to find a part number for a specific vehicle.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="vehicle" className="text-right">
                Vehicle
              </Label>
              <Input
                id="vehicle"
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                className="col-span-3"
                placeholder="e.g., 2020 Toyota Camry"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="part" className="text-right">
                Part
              </Label>
              <Textarea
                id="part"
                value={partDescription}
                onChange={(e) => setPartDescription(e.target.value)}
                className="col-span-3"
                placeholder="e.g., Front brake pads"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Find Part Number
            </Button>
          </DialogFooter>
        </form>

        {result && (
            <div className='mt-4 space-y-4 max-h-[50vh] overflow-y-auto pr-2'>
                <Alert>
                    <BookCopy className="h-4 w-4" />
                    <AlertTitle>Part Number Found</AlertTitle>
                    <AlertDescription>
                        <p className="font-bold text-lg">{result.partNumber}</p>
                    </AlertDescription>
                </Alert>
                
                <Alert variant='default'>
                    <Wrench className="h-4 w-4" />
                    <AlertTitle>Specialist Notes</AlertTitle>
                    <AlertDescription>
                        <p className="whitespace-pre-line">{result.notes}</p>
                    </AlertDescription>
                </Alert>
            </div>
        )}

        {error && (
            <div className='mt-4'>
                 <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                        {error}
                    </AlertDescription>
                </Alert>
            </div>
        )}

      </DialogContent>
    </Dialog>
  );
}
