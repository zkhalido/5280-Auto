'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { User, Wrench, ChevronDown } from 'lucide-react';
import Image from 'next/image';

export default function LandingPage() {
  const [showPortals, setShowPortals] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setShowPortals(false);
      } else {
        setShowPortals(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-background');

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      <header
        className={cn(
          'fixed top-4 right-4 z-50 flex items-center gap-2 transition-opacity duration-300',
          showPortals ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
      >
        <Button asChild variant="outline" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 hover:text-white">
          <Link href="/employee-login">
            <Wrench className="mr-2 h-4 w-4" />
            Employee Portal
          </Link>
        </Button>
        <Button asChild variant="secondary" className="bg-black/50 backdrop-blur-sm border-white/20 text-white hover:bg-white/10 hover:text-white">
          <Link href="/customer-portal">
            <User className="mr-2 h-4 w-4" />
            Customer Portal
          </Link>
        </Button>
      </header>

      <main>
        <section className="h-screen flex flex-col justify-center items-center">
          <div className="absolute inset-0 bg-black/60 z-10" />
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover"
                data-ai-hint={heroImage.imageHint}
                priority
              />
            )}
          <div className="relative z-20 text-center p-4">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-4">
              In Excellence We Strive
            </h1>
            <p className="text-lg md:text-xl max-w-2xl mx-auto text-neutral-300">
              Driving excellence with state-of-the-art service and unmatched expertise.
            </p>
          </div>
          <div className="absolute bottom-10 z-20">
            <ChevronDown className="h-12 w-12 text-white animate-bounce" />
          </div>
        </section>
      </main>
    </div>
  );
}
