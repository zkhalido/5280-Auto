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
];

export default function LandingPage() {
  const [activeServiceIndex, setActiveServiceIndex] = useState(-1);
  const [showPortals, setShowPortals] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setShowPortals(false);
      } else {
        setShowPortals(true);
      }

      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;
      
      // Start the service section transitions when the user has scrolled about 80% of the first screen's height
      const serviceSectionStart = windowHeight * 0.8;
      
      // The height of each "service" section is one full viewport height
      const sectionHeight = windowHeight;

      let currentActiveIndex = -1;
      if (scrollPosition >= serviceSectionStart) {
          // Calculate which service should be active based on scroll position
          currentActiveIndex = Math.floor((scrollPosition - serviceSectionStart) / sectionHeight);
          // Clamp the index to the bounds of the services array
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
        <Button asChild variant="secondary" className="bg-black/50 backdrop-blur-sm border-white/20 text-white hover:bg-white/10 hover:text-white">
          <Link href="/customer-portal">
            <User className="mr-2 h-4 w-4" />
            Customer Portal
          </Link>
        </Button>
      </header>

      <main>
        <section className="h-screen flex flex-col justify-center items-center sticky top-0">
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

        {/* This container defines the total scrollable height for all services */}
        <div className="relative z-30" style={{ height: `${services.length * 100}vh` }}>
          {/* This is the sticky container that holds the animated content */}
          <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
            
            {/* Render all service images, but control their opacity */}
            {services.map((service, index) => {
              const image = PlaceHolderImages.find(img => img.id === service.imageId);
              return (
                <div
                  key={service.imageId}
                  className={cn(
                    'absolute inset-0 transition-opacity duration-1000',
                    activeServiceIndex === index ? 'opacity-100' : 'opacity-0'
                  )}
                >
                  <div className="absolute inset-0 bg-black/60 z-10" />
                  {image && (
                      <Image
                        src={image.imageUrl}
                        alt={image.description}
                        fill
                        className="object-cover"
                        data-ai-hint={image.imageHint}
                      />
                  )}
                </div>
              );
            })}

            {/* Render all service text overlays, but control their opacity */}
            {services.map((service, index) => (
               <div
                  key={service.title}
                  className={cn(
                    'absolute inset-0 z-20 flex flex-col items-center justify-center h-full text-center p-8 transition-opacity duration-1000',
                     activeServiceIndex === index ? 'opacity-100' : 'opacity-0'
                  )}
                >
                  <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-primary mb-4">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-lg md:text-xl max-w-2xl text-neutral-200">
                    {service.description}
                  </p>
                </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
