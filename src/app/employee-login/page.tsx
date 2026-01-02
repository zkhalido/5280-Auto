'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppLogo } from '@/components/app-logo';
import { useToast } from '@/hooks/use-toast';

const CORRECT_PIN = '5309';

export default function EmployeeLoginPage() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numeric input and limit to 4 digits
    if (/^\d*$/.test(value) && value.length <= 4) {
      setPin(value);
      setError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === CORRECT_PIN) {
      // In a real app, you'd handle session/token management more securely.
      // For this example, we'll use sessionStorage.
      sessionStorage.setItem('5280-auth', 'true');
      toast({
        title: 'Success!',
        description: 'You have been logged in.',
      });
      router.push('/dashboard');
    } else {
      setError('Invalid PIN. Please try again.');
      setPin('');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm text-center shadow-2xl">
        <CardHeader className="space-y-2">
          <div className="flex justify-center">
            <AppLogo />
          </div>
          <CardTitle className="text-2xl">Employee Portal Access</CardTitle>
          <CardDescription>Please enter your 4-digit PIN to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pin" className="sr-only">
                PIN
              </Label>
              <Input
                id="pin"
                type="password"
                value={pin}
                onChange={handlePinChange}
                maxLength={4}
                className="text-center text-2xl tracking-[1rem]"
                placeholder="----"
                required
                autoFocus
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={pin.length !== 4}>
              Enter
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
