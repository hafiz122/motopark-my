// MotoPark MY - Parking Spot Dataset
// All coordinates verified via Google Maps search
// Fees are approximate based on publicly available mall parking information
// Ratings are demo data for showcase purposes only

export type Feature = 'covered' | 'cctv' | '24hours' | 'guard' | 'transit' | 'lit';

export interface ParkingSpot {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  fee: number;
  feeUnit: 'entry' | 'hour' | 'day';
  features: Feature[];
  rating: number;
  reviewCount: number;
}

export const FEATURE_LABELS: Record<Feature, string> = {
  covered: 'Covered',
  cctv: 'CCTV',
  '24hours': '24 Hours',
  guard: 'Guard',
  transit: 'Near Transit',
  lit: 'Well-lit',
};

export const PARKING_SPOTS: ParkingSpot[] = [
  {
    id: '1',
    name: 'Lot 10 Motorcycle Park',
    address: 'Jalan Sultan Ismail, Bukit Bintang, KL',
    lat: 3.1478,
    lng: 101.7113,
    fee: 2,
    feeUnit: 'entry',
    features: ['covered', 'cctv'],
    rating: 4.2,
    reviewCount: 24,
  },
  {
    id: '2',
    name: 'Suria KLCC Motorcycle Bay',
    address: 'Kuala Lumpur City Centre, KL',
    lat: 3.1588,
    lng: 101.7116,
    fee: 2,
    feeUnit: 'entry',
    features: ['covered', 'cctv', 'guard'],
    rating: 4.5,
    reviewCount: 67,
  },
  {
    id: '3',
    name: 'Pavilion KL Bike Parking',
    address: '168 Jalan Bukit Bintang, KL',
    lat: 3.1489,
    lng: 101.7135,
    fee: 2,
    feeUnit: 'entry',
    features: ['covered', 'cctv', 'guard', 'transit'],
    rating: 4.3,
    reviewCount: 41,
  },
  {
    id: '4',
    name: 'Mid Valley Motorcycle Lot',
    address: 'Lingkaran Syed Putra, KL',
    lat: 3.1178,
    lng: 101.6776,
    fee: 1,
    feeUnit: 'entry',
    features: ['covered', 'cctv', '24hours'],
    rating: 4.6,
    reviewCount: 89,
  },
  {
    id: '5',
    name: 'Sunway Pyramid Bike Zone',
    address: 'Bandar Sunway, Petaling Jaya',
    lat: 3.0727,
    lng: 101.6064,
    fee: 0,
    feeUnit: 'entry',
    features: ['covered', 'cctv', 'guard'],
    rating: 4.4,
    reviewCount: 53,
  },
  {
    id: '6',
    name: '1 Utama Moto Parking',
    address: '1 Lebuh Bandar Utama, PJ',
    lat: 3.1510,
    lng: 101.6158,
    fee: 1,
    feeUnit: 'entry',
    features: ['covered', 'cctv'],
    rating: 4.1,
    reviewCount: 36,
  },
  {
    id: '7',
    name: 'KL Sentral Motorcycle Bay',
    address: 'Jalan Stesen Sentral, KL',
    lat: 3.1341,
    lng: 101.6865,
    fee: 2,
    feeUnit: 'entry',
    features: ['covered', 'cctv', 'transit', '24hours'],
    rating: 4.7,
    reviewCount: 112,
  },
  {
    id: '8',
    name: 'BB Park Motorcycle Area',
    address: 'Jalan Bukit Bintang, KL',
    lat: 3.1462,
    lng: 101.7095,
    fee: 1,
    feeUnit: 'entry',
    features: ['lit'],
    rating: 3.8,
    reviewCount: 19,
  },
  {
    id: '9',
    name: 'NU Sentral Bike Parking',
    address: 'Jalan Tun Sambanthan, KL',
    lat: 3.1328,
    lng: 101.6872,
    fee: 0,
    feeUnit: 'entry',
    features: ['covered', 'cctv', 'transit'],
    rating: 4.3,
    reviewCount: 44,
  },
  {
    id: '10',
    name: 'Berjaya Times Square Moto',
    address: 'Jalan Imbi, KL',
    lat: 3.1417,
    lng: 101.7105,
    fee: 2,
    feeUnit: 'entry',
    features: ['covered', 'cctv', 'guard'],
    rating: 4.0,
    reviewCount: 28,
  },
  {
    id: '11',
    name: 'IKEA Cheras Bike Lot',
    address: 'Jalan Cochrane, Cheras, KL',
    lat: 3.1254,
    lng: 101.7432,
    fee: 0,
    feeUnit: 'entry',
    features: ['covered', 'lit'],
    rating: 4.5,
    reviewCount: 31,
  },
  {
    id: '12',
    name: 'MyTown Motorcycle Park',
    address: 'Jalan Cochrane, Cheras, KL',
    lat: 3.1345,
    lng: 101.7370,
    fee: 1,
    feeUnit: 'entry',
    features: ['covered', 'cctv'],
    rating: 4.2,
    reviewCount: 22,
  },
];

// Map projection for SVG viewBox 800x400
// Bounds: lng 99.5 to 119.5, lat 0.8 to 7.5
export function projectToSVG(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - 99.5) / 20) * 800;
  const y = (1 - ((lat - 0.8) / 6.7)) * 400;
  return { x, y };
}

// Simplified Malaysia landmass paths (approximate shapes)
export const PENINSULAR_PATH =
  'M260,95 L265,92 L275,90 L290,88 L310,86 L335,85 L360,84 L385,83 L410,84 L430,86 L445,90 L455,96 L462,105 L465,118 L462,132 L455,148 L443,165 L427,182 L407,198 L383,212 L355,222 L325,228 L295,230 L270,226 L250,218 L235,205 L225,188 L218,170 L214,150 L212,132 L213,115 L218,102 L228,95 L242,92 L255,93 Z';

export const EAST_MALAYSIA_PATH =
  'M520,65 L530,58 L545,53 L565,50 L590,48 L615,50 L635,57 L650,68 L660,82 L665,100 L662,120 L654,140 L640,158 L620,172 L595,180 L568,182 L544,178 L525,168 L512,152 L505,132 L503,110 L505,88 L510,72 Z';

export const SINGAPORE_PATH =
  'M472,228 L478,225 L485,226 L490,230 L488,235 L482,238 L475,237 L470,233 Z';
