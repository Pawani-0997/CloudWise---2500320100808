// Every system parameter and the fictional ABES Cloud rate card (INR).
export const CONFIG = {
  targetUtilisation: 0.7,
  minInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerDay: 24,
  daysPerMonth: 30,
  vm: {
    small: { label: 'VM Small (2 vCPU, 4 GB)', price: 4, capacity: 100 },
    medium: { label: 'VM Medium (4 vCPU, 8 GB)', price: 8, capacity: 200 },
    large: { label: 'VM Large (8 vCPU, 16 GB)', price: 16, capacity: 400 },
  },
  reservedDiscount: 0.4,
  paas: { price: 6, capacity: 150 },
  saasPerUser: 150,
  onPrem: { purchase: 240000, amortMonths: 36, upkeep: 3000, capacity: 400 },
  storagePerGb: 2,
  transferPerGb: 5,
  // Recommendation thresholds
  saasMinUsers: 500,
  saasMaxPeakRps: 100,
};

export const TEMPLATES = {
  'College ERP': [5,3,2,2,3,8,20,45,120,260,320,300,220,240,280,250,180,120,90,110,130,90,40,15],
  'Food Delivery': [40,20,10,8,8,15,40,80,110,120,180,420,650,600,300,180,200,300,520,780,820,600,300,120],
};
