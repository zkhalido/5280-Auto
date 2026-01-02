import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';
import { AppLogo } from '@/components/app-logo';
import { User, Wrench } from 'lucide-react';

export default function PortalSelectionPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md text-center shadow-2xl">
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            <AppLogo />
          </div>
          <CardTitle className="text-2xl">Welcome to 5280 Auto</CardTitle>
          <CardDescription>Please select your portal to continue.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col space-y-4">
          <Button asChild size="lg">
            <Link href="/employee-login">
              <Wrench className="mr-2 h-5 w-5" />
              Employee Portal
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/customer-portal">
              <User className="mr-2 h-5 w-5" />
              Customer Portal
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
