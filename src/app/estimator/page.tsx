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
import { estimateJobHours } from '@/ai/flows/estimate-job-hours';
import { Loader2, AlertTriangle, DollarSign, Wrench, Home } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';

type EstimationResult = {
    estimatedHours: number;
    procedure: string;
    warnings: string;
}

const LABOR_RATE_KEY = '5280-labor-rate';
const DEFAULT_LABOR_RATE = 150;

export default function CustomerEstimatorPage() {
  const [vehicle, setVehicle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<EstimationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [laborRate, setLaborRate] = useState(DEFAULT_LABOR_RATE);

  useEffect(() => {
    // localStorage is only available on the client
    const savedRate = localStorage.getItem(LABOR_RATE_KEY);
    setLaborRate(savedRate ? parseFloat(savedRate) : DEFAULT_LABOR_RATE);
  }, []);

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
      setError('Failed to get an estimation. Please check your inputs and try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const estimatedLaborCost = result ? result.estimatedHours * laborRate : 0;

  return (
    <div className="dark flex flex-col items-center bg-background p-4 sm:p-8 min-h-screen text-foreground">
        <header className="w-full max-w-2xl flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Instant Estimate</h1>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Link>
          </Button>
        </header>

        <Card className="w-full max-w-2xl">
            <CardHeader>
                <CardTitle>Get a Labor Estimate</CardTitle>
                <CardDescription>
                    Enter your vehicle details and the service you need to get a rough labor cost estimate. 
                    The current shop rate is ${laborRate.toFixed(2)}/hour. This does not include parts.
                </CardDescription>
            </CardHeader>
            <CardContent>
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
                 <div className="flex justify-end">
                    <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Get Estimate
                    </Button>
                </div>
                </form>

                {result && (
                    <div className='mt-6 space-y-4 max-h-[50vh] overflow-y-auto pr-2'>
                        <div className="grid grid-cols-2 gap-4">
                            <Alert>
                                <AlertTitle className='flex items-center gap-2'>
                                    Estimated Time
                                </AlertTitle>
                                <AlertDescription>
                                    <span className='font-bold text-lg'>{result.estimatedHours}</span> hour(s)
                                </AlertDescription>
                            </Alert>
                            <Alert>
                                <DollarSign className="h-4 w-4" />
                                <AlertTitle className='flex items-center gap-2'>
                                Est. Labor Cost
                                </AlertTitle>
                                <AlertDescription>
                                    <span className='font-bold text-lg'>${estimatedLaborCost.toFixed(2)}</span>
                                </AlertDescription>
                            </Alert>
                        </div>
                        
                        <Alert variant='default'>
                            <Wrench className="h-4 w-4" />
                            <AlertTitle>Procedure</AlertTitle>
                            <AlertDescription>
                                <p className="whitespace-pre-line">{result.procedure}</p>
                            </AlertDescription>
                        </Alert>

                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Potential Complications</AlertTitle>
                            <AlertDescription>
                                <p className="whitespace-pre-line">{result.warnings}</p>
                            </AlertDescription>
                        </Alert>
                    </div>
                )}

                {error && (
                    <div className='mt-6'>
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>
                                {error}
                            </AlertDescription>
                        </Alert>
                    </div>
                )}
            </CardContent>
        </Card>
        <p className="text-xs text-muted-foreground mt-4 max-w-2xl text-center">
            Disclaimer: This is an AI-generated estimate and is for informational purposes only. Actual costs and time may vary. It does not include the cost of parts or cover unforeseen complications.
        </p>
    </div>
  );
}
