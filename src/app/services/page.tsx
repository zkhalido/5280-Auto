
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { CheckCircle, Home } from "lucide-react";
import Link from "next/link";

const services = [
  {
    title: "Brake Pad Replacement",
    price: 180,
    description: "Ensure your safety with our expert brake pad replacement services. We use high-quality parts for optimal performance.",
    keyword: "Brake Repair Aurora"
  },
  {
    title: "Full Synthetic Oil Change",
    price: 85,
    description: "Keep your engine running smoothly with a full synthetic oil change. Includes a filter change and fluid top-off.",
    keyword: "Oil Change Aurora CO"
  },
  {
    title: "Check Engine Light Diagnostic",
    price: 120,
    description: "Don't ignore that warning light. Our advanced diagnostics will pinpoint the issue quickly and accurately.",
    keyword: "Engine Diagnostics Aurora"
  },
  {
    title: "Alternator Replacement",
    price: 300,
    description: "Having electrical issues? We can replace your faulty alternator to get your car's charging system back in order.",
    keyword: "Alternator Repair Aurora"
  },
  {
    title: "Water Pump Repair",
    price: 420,
    description: "Prevent overheating and major engine damage with our professional water pump repair and replacement services.",
    keyword: "Cooling System Service"
  },
  {
    title: "A/C Recharge & Service",
    price: 180,
    description: "Stay cool during the summer months. We'll recharge your A/C system and check for any leaks or issues.",
    keyword: "Car AC Repair Aurora"
  },
  {
    title: "Suspension/Strut Work",
    price: 360,
    description: "Improve your ride comfort and handling with our suspension and strut replacement services.",
    keyword: "Shocks and Struts Aurora"
  }
];

const germanServices = [
    {
        title: "Advanced Diagnostics",
        description: "Specialized diagnostics for BMW (ISTA), Audi/VW (VCDS), and Mercedes-Benz (XENTRY) to accurately identify issues."
    },
    {
        title: "Intake Valve Walnut Blasting",
        description: "Restore performance and efficiency on direct-injection engines with our professional walnut blasting service."
    },
    {
        title: "VANOS & Valvetronic Service",
        description: "Expert service for BMW's variable valve timing and lift systems to resolve performance issues and prevent failure."
    },
    {
        title: "DSG & DCT Transmission Service",
        description: "Fluid and filter changes for dual-clutch transmissions to ensure smooth shifting and longevity."
    }
];

const serviceIntervals = [
    {
        title: "Mercedes-Benz: Service A",
        description: "Typically due every 10,000 miles or 1 year. Includes synthetic motor oil replacement, oil filter replacement, fluid level checks, and a brake inspection."
    },
    {
        title: "Mercedes-Benz: Service B",
        description: "Typically due every 20,000 miles or 2 years. Includes all items from Service A, plus cabin dust/combination filter replacement and brake fluid exchange."
    },
    {
        title: "BMW: Oil Service & Vehicle Check",
        description: "Condition Based Service (CBS) system will notify you when service is due. We perform oil services, inspections, and vehicle checks as recommended."
    },
    {
        title: "Audi/VW: Minor & Major Maintenance",
        description: "Following factory-scheduled maintenance intervals, typically every 10,000 miles. We handle everything from oil changes to timing belt services."
    }
];


const whyUsPoints = [
    "Certified technicians with years of experience.",
    "Proudly serving the Aurora community with honest and reliable service.",
    "State-of-the-art diagnostic and repair equipment.",
    "We stand by our work with a comprehensive warranty.",
    "Transparent pricing and we'll beat any Repair Pal estimate, guaranteed."
];

export default function ServicesPage() {
    const shopAddress = '332 Norfolk St Unit C, Aurora, CO 80011';
    const shopPhone = '(720) 235-9449';

  return (
    <div className="dark bg-background text-foreground min-h-screen">
      <header className="py-6 px-4 sm:px-8 bg-black/50 sticky top-0 z-50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
            <h1 className="text-xl font-bold tracking-tight text-primary">
                5280 Auto Services
            </h1>
            <Button asChild variant="outline">
                <Link href="/">
                    <Home className="mr-2 h-4 w-4" />
                    Home
                </Link>
            </Button>
        </div>
      </header>

      <main className="py-12 sm:py-16 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tighter mb-4">
              Auto Repair Services in Aurora, CO
            </h1>
            <p className="text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground">
              Honest work, fair prices. We offer a wide range of services to keep your vehicle running at its best. All prices are labor-only estimates.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <Card key={service.title} className="flex flex-col shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
                <CardHeader>
                  <CardTitle className="text-2xl">{service.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground mb-4">{service.description}</p>
                </CardContent>
                <CardFooter>
                  <p className="text-3xl font-bold text-primary">
                    ${service.price}
                    <span className="text-sm font-normal text-muted-foreground"> Starting At</span>
                  </p>
                </CardFooter>
              </Card>
            ))}
          </div>

          <section className="mt-24">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tighter mb-4">
                Specialized German Vehicle Services
              </h2>
              <p className="text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground">
                We are experts in BMW, Mercedes-Benz, Audi, and Volkswagen repair. Our labor rate for German vehicles is $120/hour.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {germanServices.map((service) => (
                <Card key={service.title} className="flex flex-col shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
                    <CardHeader>
                    <CardTitle className="text-2xl">{service.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                    <p className="text-muted-foreground mb-4">{service.description}</p>
                    </CardContent>
                </Card>
                ))}
            </div>
          </section>

          <section className="mt-24">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tighter mb-4">
                German Vehicle Service Intervals
              </h2>
              <p className="text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground">
                We follow manufacturer-specific schedules to keep your German car in pristine condition, including Mercedes-Benz Service A & B.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {serviceIntervals.map((service) => (
                <Card key={service.title} className="flex flex-col shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
                    <CardHeader>
                    <CardTitle className="text-2xl">{service.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                    <p className="text-muted-foreground mb-4">{service.description}</p>
                    </CardContent>
                </Card>
                ))}
            </div>
          </section>

          <section className="mt-24 bg-card p-8 rounded-lg">
            <h2 className="text-4xl font-bold text-center mb-8">Why 5280 Auto?</h2>
            <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-1 gap-6">
              {whyUsPoints.map((point, index) => (
                <div key={index} className="flex items-start gap-4">
                  <CheckCircle className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                  <p className="text-lg text-muted-foreground">{point}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
                <Button asChild size="lg">
                    <Link href="/#contact">Get in Touch</Link>
                </Button>
            </div>
          </section>

        </div>
      </main>
      
      <footer className="mt-16 py-8 border-t border-border">
          <div className="max-w-7xl mx-auto text-center text-muted-foreground">
              <p className="font-bold">5280 Auto</p>
              <p>{shopAddress}</p>
              <p>{shopPhone}</p>
          </div>
      </footer>
    </div>
  );
}
