'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { User, Wrench, MapPin, Phone, Mail, Copy, Check, Calculator, ChevronDown, Menu, Newspaper, Briefcase } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const services = [
  {
    id: 'hero',
    title: 'In Excellence We Strive',
    subtitle: 'Driving excellence with state-of-the-art service and unmatched expertise.',
    image: PlaceHolderImages.find(img => img.id === 'hero-background'),
  },
  {
    id: 'brakes',
    title: 'Brake Services for Any Make & Model',
    subtitle: 'We have the ability to change all brakes for any make and model, ensuring your safety and vehicle performance.',
    image: PlaceHolderImages.find(img => img.id === 'service-brakes'),
  },
  {
    id: 'engine',
    title: 'Advanced Engine Diagnostics',
    subtitle: 'Peak performance and reliability starts here.',
    image: PlaceHolderImages.find(img => img.id === 'service-engine'),
  },
];

const SHOP_ADDRESS_KEY = '5280-shop-address';
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const SHOP_PHONE_KEY = '5280-shop-phone';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';


export default function LandingPage() {
  const [addressCopied, setAddressCopied] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [showScroll, setShowScroll] = useState(true);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopAddress, setShopAddress] = useState(DEFAULT_SHOP_ADDRESS);
  const [addressToCopy, setAddressToCopy] = useState(DEFAULT_SHOP_ADDRESS.replace('\n', ' '));
  const [shopPhone, setShopPhone] = useState(DEFAULT_SHOP_PHONE);


  useEffect(() => {
    const handleScroll = () => {
      // Hide the scroll arrow if user has scrolled down a bit
      if (window.scrollY > 50) {
        setShowScroll(false);
      } else {
        setShowScroll(true);
      }
    };
    
    const savedAddress = localStorage.getItem(SHOP_ADDRESS_KEY);
    if (savedAddress) {
        setShopAddress(savedAddress);
        setAddressToCopy(savedAddress.replace('\n', ' '));
    }

    const savedPhone = localStorage.getItem(SHOP_PHONE_KEY);
    setShopPhone(savedPhone || DEFAULT_SHOP_PHONE);


    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  const handleCopy = (textToCopy: string, type: 'address' | 'phone' | 'email') => {
    navigator.clipboard.writeText(textToCopy);
    if (type === 'address') {
      setAddressCopied(true);
      setTimeout(() => setAddressCopied(false), 2000);
    } else if (type === 'phone') {
      setPhoneCopied(true);
      setTimeout(() => setPhoneCopied(false), 2000);
    } else if (type === 'email') {
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    }
  };


  return (
    <div className="bg-black text-white min-h-screen font-sans">
      <header
        className='fixed top-4 left-0 right-0 px-4 z-50 flex items-center justify-between'
      >
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-2">
           <Button asChild variant="outline" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 text-white hover:text-white">
              <Link href="/estimator-redirect">
                <Calculator className="mr-2 h-4 w-4" />
                Get an Estimate
              </Link>
            </Button>
            <Button asChild variant="outline" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 text-white hover:text-white">
              <Link href="#contact">
                Contact Us
              </Link>
            </Button>
            <Button asChild variant="outline" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 text-white hover:text-white">
              <Link href="/services">
                Services
              </Link>
            </Button>
        </div>
        <div className="hidden md:flex items-center gap-2">
            <Button asChild variant="outline" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 text-white hover:text-white">
              <Link href="/employee-login">
                <Wrench className="mr-2 h-4 w-4" />
                Employee Portal
              </Link>
            </Button>
            <Button asChild variant="outline" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 text-white hover:text-white">
              <Link href="/customer-portal">
                <Newspaper className="mr-2 h-4 w-4" />
                Blog
              </Link>
            </Button>
        </div>
        
        {/* Mobile Menu */}
        <div className="md:hidden flex items-center justify-end w-full">
            <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                 <Button variant="outline" size="icon" className="bg-black/50 backdrop-blur-sm border-white/20 hover:bg-white/10 text-white hover:text-white">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-black/80 backdrop-blur-md border-l-white/20 text-white">
                <SheetHeader>
                  <SheetTitle className="sr-only">Main Menu</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-4 mt-8">
                  <Link href="/estimator-redirect" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-lg font-semibold py-2">
                    <Calculator className="mr-2 h-5 w-5" /> Get an Estimate
                  </Link>
                   <Link href="#contact" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-lg font-semibold py-2">
                    <Phone className="mr-2 h-5 w-5" /> Contact Us
                  </Link>
                  <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-lg font-semibold py-2">
                    <Briefcase className="mr-2 h-5 w-5" /> Services
                  </Link>
                  <Link href="/employee-login" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-lg font-semibold py-2">
                     <Wrench className="mr-2 h-5 w-5" /> Employee Portal
                  </Link>
                  <Link href="/customer-portal" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-lg font-semibold py-2">
                     <Newspaper className="mr-2 h-5 w-5" /> Blog
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
        </div>
      </header>

      <main>
        {services.map((service, index) => (
          service && service.image && (
            <section key={service.id} className="relative h-screen flex flex-col justify-center items-center text-center p-4">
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
              <div className="relative z-20">
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-4">
                  {service.title}
                </h1>
                <p className="text-lg md:text-xl max-w-2xl mx-auto text-neutral-300">
                  {service.subtitle}
                </p>
              </div>
               {index === 0 && (
                <div className={`absolute bottom-10 left-1/2 -translate-x-1/2 z-20 transition-opacity duration-500 ${showScroll ? 'opacity-100' : 'opacity-0'}`}>
                  <ChevronDown className="h-16 w-16 text-white animate-bob" />
                </div>
              )}
            </section>
          )
        ))}

        <section id="contact" className="relative bg-black py-24 px-4 text-center scroll-mt-20">
          <div className="relative z-20 max-w-5xl mx-auto">
              <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-12">
                  Contact Us
              </h2>
              <div className="grid grid-cols-1 gap-12 text-left items-center">
                  <div className="grid sm:grid-cols-3 gap-8">
                      <div onClick={() => handleCopy(addressToCopy, "address")} className="cursor-pointer group">
                          <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                            <MapPin />
                            Address
                            <span className="transition-opacity duration-300 opacity-0 group-hover:opacity-100">
                              {addressCopied ? <Check className="text-green-500" /> : <Copy />}
                            </span>
                          </h3>
                          <p className="text-lg text-neutral-300 group-hover:text-primary transition-colors whitespace-pre-line">
                            {addressCopied ? 'Copied to clipboard!' : shopAddress}
                          </p>
                      </div>
                      <div onClick={() => handleCopy(shopPhone, "phone")} className="cursor-pointer group">
                          <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                            <Phone /> 
                            Phone
                            <span className="transition-opacity duration-300 opacity-0 group-hover:opacity-100">
                              {phoneCopied ? <Check className="text-green-500" /> : <Copy />}
                            </span>
                          </h3>
                          <p className="text-lg text-neutral-300 group-hover:text-primary transition-colors">
                            {phoneCopied ? 'Copied to clipboard!' : shopPhone}
                          </p>
                      </div>
                      <div onClick={() => handleCopy("5280AutoLLC@Gmail.com", "email")} className="cursor-pointer group">
                          <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                            <Mail /> 
                            Email
                             <span className="transition-opacity duration-300 opacity-0 group-hover:opacity-100">
                              {emailCopied ? <Check className="text-green-500" /> : <Copy />}
                            </span>
                          </h3>
                          <p className="text-lg text-neutral-300 group-hover:text-primary transition-colors">
                            {emailCopied ? 'Copied to clipboard!' : "5280AutoLLC@Gmail.com"}
                          </p>
                      </div>
                  </div>
                  <div>
                    <div className="h-[500px] rounded-lg overflow-hidden border-2 border-primary/50 shadow-2xl shadow-primary/20">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3067.432607149021!2d-104.81093158462419!3d39.7523119794475!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x876c61f2537c3555%3A0x868b3e8a4a58742d!2s332%20Norfolk%20St%20c%2C%20Aurora%2C%20CO%2080011!5e0!3m2!1sen!2sus!4v1684358824982!5m2!1sen!2sus"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen={false}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Google Map of 332 Norfolk St, Aurora, CO"
                        ></iframe>
                    </div>
                  </div>
              </div>
          </div>
        </section>
      </main>
    </div>
  );
}
