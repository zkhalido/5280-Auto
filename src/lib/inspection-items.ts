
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
      'Brake Lights',
      'Windshield Condition',
      'Mirrors / Glass',
      'Fuel Tank Cap Gasket',
      'Clutch Operation',
      'Back-up Lights Left / Right',
      'Dash Warning Lights'
    ]
  },
  {
    name: 'Under Hood (Fluids)',
    items: [
      'Engine Oil',
      'Coolant',
      'Brake Fluid',
      'Power Steering Fluid',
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
      'CV Axles/Boots',
      'Inspect Nuts and Bolts on Body Chassis'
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
  },
  {
    name: 'Tires',
    items: [
      'Tire Pressure - Left Front',
      'Tire Pressure - Right Front',
      'Tire Pressure - Left Rear',
      'Tire Pressure - Right Rear',
      'Tread Depth - Left Front',
      'Tread Depth - Right Front',
      'Tread Depth - Left Rear',
      'Tread Depth - Right Rear',
      'Tire Condition / Wear Pattern'
    ]
  }
];
