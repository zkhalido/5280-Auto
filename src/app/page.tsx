
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { User, Wrench, ChevronDown } from 'lucide-react';
import Image from 'next/image';

const services = [
  {
    id: 'hero',
    title: 'In Excellence We Strive',
    subtitle: 'Driving excellence with state-of-the-art service and unmatched expertise.',
    image: PlaceHolderImages.find(img => img.id === 'hero-background'),
  },
  {
    id: 'brakes',
    title: 'Unmatched Stopping Power',
    subtitle: 'Precision-engineered for safety and performance.',
    image: PlaceHolderImages.find(img => img.id === 'service-brakes'),
  },
];

export default function LandingPage() {

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      <header
        className='fixed top-4 right-4 z-50 flex items-center gap-2'
      >
        <Button asChild variant="outline" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 text-white hover:text-white">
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
        {services.map((service, index) => (
          <section key={service.id} className="relative h-screen flex flex-col justify-center items-center text-center p-4">
            {service.image && (
                <>
                  <div className="absolute inset-0 bg-black/60 z-10" />
                  <Image
                    src={service.image.imageUrl}
                    alt={service.image.description}
                    fill
                    className="object-cover"
                    data-ai-hint={service.image.imageHint}
                    priority={index === 0}
                  />
                </>
            )}
            <div className="relative z-20">
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-4">
                {service.title}
              </h1>
              <p className="text-lg md:text-xl max-w-2xl mx-auto text-neutral-300">
                {service.subtitle}
              </p>
            </div>
            {index === 0 && (
                 <div className="absolute bottom-10 z-20">
                    <ChevronDown className="h-12 w-12 text-white animate-bounce" />
                </div>
            )}
          </section>
        ))}
      </main>
    </div>
  );
}
