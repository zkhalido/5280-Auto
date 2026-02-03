
export type InspectionCategory = {
  name: string;
  items: string[];
};

export const INSPECTION_CATEGORIES: InspectionCategory[] = [
  {
    name: 'Interior/Exterior',
    items: [
      'Horn',
      'Wipers/Washers',
      'A/C and Heater Operation',
      'Emergency Brake Operation',
      'Headlights & Taillights',
      'Turn Signals & Hazard Lights',
      'Brake Lights'
    ]
  },
  {
    name: 'Under Hood (Fluids)',
    items: [
      'Engine Oil',
      'Coolant',
      'Brake Fluid',
      'Power Steering Fluid',
      'Washer Fluid',
      'Transmission Fluid'
    ]
  },
  {
    name: 'Under Hood (Components)',
    items: [
      'Air Filter',
      'Cabin Air Filter',
      'Drive Belts',
      'Hoses',
      'Battery & Terminals'
    ]
  },
  {
    name: 'Under Vehicle',
    items: [
      'Exhaust System',
      'Steering Components',
      'Suspension Components (Shocks/Struts)',
      'CV Axles/Boots'
    ]
  },
  {
    name: 'Tires',
    items: [
      'Tire Pressure (Front Left)',
      'Tire Pressure (Front Right)',
      'Tire Pressure (Rear Left)',
      'Tire Pressure (Rear Right)',
      'Tread Depth (Front Left)',
      'Tread Depth (Front Right)',
      'Tread Depth (Rear Left)',
      'Tread Depth (Rear Right)'
    ]
  },
  {
    name: 'Brakes',
    items: [
        'Front Brake Pads/Shoes',
        'Rear Brake Pads/Shoes',
        'Brake Rotors/Drums',
        'Brake Lines & Hoses'
    ]
  }
];
