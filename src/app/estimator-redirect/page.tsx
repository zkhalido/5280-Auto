'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function EstimatorRedirectPage() {
  const [countdown, setCountdown] = useState(10);
  const externalUrl = 'https://repairpal.com/estimator';

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      window.location.href = externalUrl;
    }
  }, [countdown]);

  return (
    <div className="bg-black text-white min-h-screen font-sans flex flex-col items-center justify-center text-center p-4">
      <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-6">
        Bring us the Repair Pal estimate and we will beat it <span className="text-primary">GUARANTEED</span>
      </h1>
      <p className="text-lg md:text-xl text-neutral-300 mb-8">
        Redirecting you to RepairPal in {countdown} second{countdown !== 1 ? 's' : ''}...
      </p>
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}
