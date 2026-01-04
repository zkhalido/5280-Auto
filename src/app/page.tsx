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
      const scrollContainer = scrollContainerRef.current;
      if (!scrollContainer) return;
      
      const { top: containerTop } = scrollContainer.getBoundingClientRect();
      const featureHeight = window.innerHeight;
      const scrollY = window.scrollY;

      if (scrollY > 50) {
        setShowPortals(false);
      } else {
        setShowPortals(true);
      }
      
      const newActiveIndex = Math.floor(scrollY / featureHeight);
      if (newActiveIndex !== activeIndex && newActiveIndex < services.length) {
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

      <main ref={scrollContainerRef}>
        <div style={{ height: `${services.length * 100}vh` }}>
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
            <div className="relative z-20 text-center p-4">
              {services.map((service, index) => (
                <div
                  key={service.id}
                  className={cn(
                    'absolute inset-0 flex flex-col justify-center items-center transition-opacity duration-1000',
                    activeIndex === index ? 'opacity-100' : 'opacity-0',
                    'transform',
                    activeIndex === index ? 'translate-y-0' : (index > activeIndex ? 'translate-y-10' : '-translate-y-10')
                  )}
                  style={{
                    top: `calc(50% - (1rem * ${index}))` // Adjust this to prevent text overlap if needed
                  }}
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
                activeIndex > 0 ? "opacity-0" : "opacity-100"
            )}>
              <ChevronDown className="h-12 w-12 text-white animate-bounce" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
