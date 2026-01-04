'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { User, Wrench } from 'lucide-react';
import Image from 'next/image';

const services = [
  {
    title: 'Engine Diagnostics',
    description: 'State-of-the-art diagnostics to identify and resolve any engine issues, ensuring peak performance and reliability.',
    imageId: 'service-engine',
  },
  {
    title: 'Brake Services',
    description: 'Comprehensive brake inspections, repairs, and replacements to guarantee your safety on the road.',
    imageId: 'service-brakes',
  },
  {
    title: 'Suspension & Steering',
    description: 'From wheel alignments to shock and strut replacement, we ensure your ride is smooth and your handling is precise.',
    imageId: 'service-suspension',
  },
  {
    title: 'Transmission Repair',
    description: 'Expert service for both automatic and manual transmissions to keep your vehicle shifting smoothly.',
    imageId: 'service-transmission',
  },
  {
    title: 'Electrical Systems',
    description: 'Advanced troubleshooting for all your vehicle\'s electrical needs, from battery issues to complex wiring problems.',
    imageId: 'service-electrical',
  },
];

export default function LandingPage() {
  const [activeServiceIndex, setActiveServiceIndex] = useState(0);
  const [showPortals, setShowPortals] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      // Handle portal buttons visibility
      if (window.scrollY > 50) {
        setShowPortals(false);
      } else {
        setShowPortals(true);
      }

      // Handle active service highlighting
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;
      
      // We start counting sections after the hero (100vh)
      const serviceSectionStart = windowHeight; 
      const sectionHeight = windowHeight;

      let currentActiveIndex = Math.floor((scrollPosition - serviceSectionStart) / sectionHeight);
      
      // Clamp the index within bounds of our services
      if (scrollPosition < serviceSectionStart) {
        currentActiveIndex = -1; // Before services start
      } else {
        currentActiveIndex = Math.max(0, Math.min(services.length - 1, currentActiveIndex));
      }

      setActiveServiceIndex(currentActiveIndex);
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
        <Button asChild variant="secondary" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 hover:text-white">
          <Link href="/customer-portal">
            <User className="mr-2 h-4 w-4" />
            Customer Portal
          </Link>
        </Button>
      </header>

      <main>
        <section className="h-screen flex flex-col justify-center items-center sticky top-0 -z-10">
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
              Precision Auto Care
            </h1>
            <p className="text-lg md:text-xl max-w-2xl mx-auto text-neutral-300">
              Driving excellence with state-of-the-art service and unmatched expertise.
            </p>
          </div>
        </section>

        <div className="relative z-30" style={{ height: `${services.length * 100}vh` }}>
          <div className="sticky top-0 h-screen flex items-center justify-center">
            <div className="container mx-auto px-4 grid md:grid-cols-2 gap-16 items-center">
              <div className="md:order-2">
                {services.map((service, index) => {
                  const image = PlaceHolderImages.find(img => img.id === service.imageId);
                  return (
                    <div
                      key={service.imageId}
                      className={cn(
                        'absolute inset-0 transition-opacity duration-500',
                        activeServiceIndex === index ? 'opacity-100' : 'opacity-0'
                      )}
                    >
                      {image && (
                         <Image
                            src={image.imageUrl}
                            alt={image.description}
                            fill
                            className="object-cover rounded-lg"
                            data-ai-hint={image.imageHint}
                          />
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="space-y-8 relative text-left">
                {services.map((service, index) => (
                  <div
                    key={service.title}
                    className={cn(
                      'transition-opacity duration-300',
                      activeServiceIndex !== index && 'opacity-30'
                    )}
                  >
                    <h3 className="text-3xl md:text-4xl font-bold tracking-tight text-primary">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-lg text-neutral-300">
                      {service.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
