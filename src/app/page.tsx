import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AppLogo } from '@/components/app-logo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md text-center shadow-2xl">
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            <AppLogo />
          </div>
          <CardTitle className="text-4xl font-bold tracking-tighter">Welcome to 5280 Auto</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            Your one-stop shop for auto repair management.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 p-6">
          <Button asChild size="lg" className="w-full">
            <Link href="/dashboard">Employee Portal</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full">
            <Link href="#">Customer Portal</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
