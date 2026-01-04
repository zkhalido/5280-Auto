
'use client';

import { useState, useEffect, useRef } from 'react';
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
  const [showPortals, setShowPortals] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const featureRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Toggle portal buttons based on scroll position
      if (scrollY > 50) {
        setShowPortals(false);
      } else {
        setShowPortals(true);
      }
      
      let newActiveIndex = 0;
      for (let i = featureRefs.current.length - 1; i >= 0; i--) {
        const feature = featureRefs.current[i];
        if (feature && feature.offsetTop <= scrollY + window.innerHeight / 2) {
            newActiveIndex = i;
            break;
        }
      }

      if (newActiveIndex !== activeIndex) {
        setActiveIndex(newActiveIndex);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeIndex]);

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      <header
        className={cn(
          'fixed top-4 right-4 z-50 flex items-center gap-2 transition-opacity duration-300',
          showPortals ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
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
        <div ref={scrollContainerRef} className="relative z-10">
          {services.map((service, index) => (
            <div
              key={service.id}
              ref={el => (featureRefs.current[index] = el)}
              className="h-screen" // Each section is a trigger
            />
          ))}
        </div>

        <div className="sticky top-0 h-screen flex flex-col justify-center items-center">
            {/* Image Layers */}
            {services.map((service, index) => (
              service.image && (
                <div
                  key={service.id}
                  className={cn(
                    'absolute inset-0 transition-opacity duration-1000',
                    activeIndex === index ? 'opacity-100' : 'opacity-0'
                  )}
                >
                  <div className="absolute inset-0 bg-black/60 z-10" />
                  <Image
                    src={service.image.imageUrl}
                    alt={service.image.description}
                    fill
                    className="object-cover"
                    data-ai-hint={service.image.imageHint}
                    priority={index === 0}
                  />
                </div>
              )
            ))}

            {/* Text Layers */}
            <div className="relative z-20 text-center p-4 w-full">
              {services.map((service, index) => (
                <div
                  key={service.id}
                  className={cn(
                    'absolute inset-0 flex flex-col justify-center items-center transition-all duration-700 ease-in-out',
                    activeIndex === index ? 'opacity-100 translate-y-0' : 'opacity-0',
                    index > activeIndex ? 'translate-y-8' : '-translate-y-8'
                  )}
                >
                  <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-4">
                    {service.title}
                  </h1>
                  <p className="text-lg md:text-xl max-w-2xl mx-auto text-neutral-300">
                    {service.subtitle}
                  </p>
                </div>
              ))}
            </div>

            {/* Scroll Down Arrow */}
            <div className={cn(
                "absolute bottom-10 z-20 transition-opacity duration-500",
                showPortals ? "opacity-100" : "opacity-0"
            )}>
              <ChevronDown className="h-12 w-12 text-white animate-bounce" />
            </div>
        </div>
      </main>
    </div>
  );
}
