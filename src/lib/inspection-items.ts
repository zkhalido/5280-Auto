
export type InspectionCategory = {
  name: string;
  items: string[];
};

export const INSPECTION_CATEGORIES: InspectionCategory[] = [
  {
    name: 'Topside: Components',
    items: [
      'Wipers/Washers',
      'A/C and Heater Operation',
      'Emergency Brake Operation',
      'Headlights & Taillights',
      'Turn Signals & Hazard Lights',
      'Dash Warning Lights'
    ]
  },
  {
    name: 'Topside: Fluids & Filters',
    items: [
      'Engine Oil',
      'Coolant',
      'Brake Fluid',
      'Power Steering Fluid',
      'Transmission Fluid',
      'Air Filter',
      'Cabin Air Filter',
      'Drive Belts',
      'Hoses',
      'Battery & Terminals'
    ]
  },
  {
    name: 'Bottomside: Components',
    items: [
      'Exhaust System',
      'Steering Components',
      'Suspension Components (Shocks/Struts)',
      'CV Axles/Boots'
    ]
  },
  {
    name: 'Bottomside: Brakes',
    items: [
        'Front Brake Pads/Shoes',
        'Rear Brake Pads/Shoes',
        'Brake Rotors/Drums',
        'Brake Lines & Hoses'
    ]
  }
];
