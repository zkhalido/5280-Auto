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
import { estimateJobHours } from '@/ai/flows/estimate-job-hours';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type EstimateHoursDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

type EstimationResult = {
    estimatedHours: number;
    warnings: string;
}

export function EstimateHoursDialog({ isOpen, onOpenChange }: EstimateHoursDialogProps) {
  const [vehicle, setVehicle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<EstimationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle || !jobDescription) return;

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await estimateJobHours({
        vehicle,
        jobDescription,
      });
      setResult(response);
    } catch (err) {
      console.error(err);
      setError('Failed to get an estimation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Reset state when closing
      setVehicle('');
      setJobDescription('');
      setResult(null);
      setError(null);
      setIsLoading(false);
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Estimate Job Hours</DialogTitle>
          <DialogDescription>
            Use AI to estimate the hours required for a job and get potential warnings.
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
              <Label htmlFor="description" className="text-right">
                Description
              </Label>
              <Textarea
                id="description"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="col-span-3"
                placeholder="e.g., Replace front brake pads and rotors"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Get Estimate
            </Button>
          </DialogFooter>
        </form>

        {result && (
            <div className='mt-4 space-y-4'>
                <Alert>
                    <AlertTitle className='flex items-center gap-2'>
                        Estimated Time
                    </AlertTitle>
                    <AlertDescription>
                        This job is estimated to take approximately <span className='font-bold'>{result.estimatedHours} hour(s)</span>.
                    </AlertDescription>
                </Alert>
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Potential Warnings</AlertTitle>
                    <AlertDescription>
                        {result.warnings}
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
