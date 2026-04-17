export interface County {
  n: string;        // name
  lng: number;      // centroid longitude
  lat: number;      // centroid latitude
  count: number;    // current registration count
}

// 47 Kenyan counties with GPS centroids and seed registration counts
export const COUNTIES_SEED: Omit<County, 'count'>[] = [
  { n: 'Nairobi',           lng: 36.82, lat: -1.28 },
  { n: 'Kiambu',            lng: 36.88, lat: -1.02 },
  { n: 'Nakuru',            lng: 36.07, lat: -0.30 },
  { n: 'Mombasa',           lng: 39.67, lat: -4.05 },
  { n: 'Kisumu',            lng: 34.76, lat: -0.09 },
  { n: 'Uasin Gishu',       lng: 35.27, lat:  0.52 },
  { n: 'Meru',              lng: 37.65, lat:  0.05 },
  { n: 'Kilifi',            lng: 39.85, lat: -3.51 },
  { n: 'Kakamega',          lng: 34.75, lat:  0.28 },
  { n: 'Machakos',          lng: 37.27, lat: -1.52 },
  { n: 'Kajiado',           lng: 36.78, lat: -2.10 },
  { n: 'Nyeri',             lng: 36.95, lat: -0.42 },
  { n: "Murang'a",          lng: 37.15, lat: -0.72 },
  { n: 'Bungoma',           lng: 34.56, lat:  0.56 },
  { n: 'Siaya',             lng: 34.29, lat:  0.06 },
  { n: 'Trans Nzoia',       lng: 34.96, lat:  1.06 },
  { n: 'Kirinyaga',         lng: 37.35, lat: -0.49 },
  { n: 'Embu',              lng: 37.45, lat: -0.53 },
  { n: 'Kwale',             lng: 39.06, lat: -4.18 },
  { n: 'Laikipia',          lng: 36.50, lat:  0.32 },
  { n: 'Vihiga',            lng: 34.72, lat:  0.07 },
  { n: 'Nandi',             lng: 35.13, lat:  0.18 },
  { n: 'Kericho',           lng: 35.29, lat: -0.37 },
  { n: 'Bomet',             lng: 35.34, lat: -0.79 },
  { n: 'Migori',            lng: 34.48, lat: -0.94 },
  { n: 'Homa Bay',          lng: 34.46, lat: -0.55 },
  { n: 'Kisii',             lng: 34.77, lat: -0.68 },
  { n: 'Nyamira',           lng: 34.94, lat: -0.56 },
  { n: 'Makueni',           lng: 37.62, lat: -2.06 },
  { n: 'Kitui',             lng: 38.01, lat: -1.37 },
  { n: 'Nyandarua',         lng: 36.62, lat: -0.19 },
  { n: 'Narok',             lng: 35.87, lat: -1.09 },
  { n: 'Busia',             lng: 34.11, lat:  0.46 },
  { n: 'Tharaka-Nithi',     lng: 37.86, lat: -0.37 },
  { n: 'Taita Taveta',      lng: 38.48, lat: -3.32 },
  { n: 'Baringo',           lng: 36.08, lat:  0.64 },
  { n: 'Elgeyo Marakwet',   lng: 35.58, lat:  0.77 },
  { n: 'Lamu',              lng: 40.90, lat: -2.27 },
  { n: 'Tana River',        lng: 40.10, lat: -1.52 },
  { n: 'Isiolo',            lng: 37.98, lat:  0.36 },
  { n: 'West Pokot',        lng: 35.24, lat:  1.71 },
  { n: 'Samburu',           lng: 37.08, lat:  1.06 },
  { n: 'Marsabit',          lng: 37.99, lat:  2.34 },
  { n: 'Turkana',           lng: 35.60, lat:  3.31 },
  { n: 'Garissa',           lng: 39.65, lat: -0.45 },
  { n: 'Wajir',             lng: 40.06, lat:  1.76 },
  { n: 'Mandera',           lng: 41.25, lat:  3.94 },
];

// Seed counts (approximate, will be overridden by Supabase if configured)
const SEED_COUNTS: Record<string, number> = {
  'Nairobi': 18400, 'Kiambu': 12200, 'Nakuru': 9800, 'Mombasa': 8100,
  'Kisumu': 7300, 'Uasin Gishu': 5900, 'Meru': 4700, 'Kilifi': 4100,
  'Kakamega': 3900, 'Machakos': 3600, 'Kajiado': 3200, 'Nyeri': 2900,
  "Murang'a": 2700, 'Bungoma': 2500, 'Siaya': 2300, 'Trans Nzoia': 2200,
  'Kirinyaga': 2100, 'Embu': 1900, 'Kwale': 1700, 'Laikipia': 1600,
  'Vihiga': 1500, 'Nandi': 1400, 'Kericho': 1300, 'Bomet': 1200,
  'Migori': 1100, 'Homa Bay': 1000, 'Kisii': 950, 'Nyamira': 900,
  'Makueni': 1400, 'Kitui': 1200, 'Nyandarua': 1100, 'Narok': 880,
  'Busia': 920, 'Tharaka-Nithi': 800, 'Taita Taveta': 650, 'Baringo': 480,
  'Elgeyo Marakwet': 420, 'Lamu': 500, 'Tana River': 360, 'Isiolo': 320,
  'West Pokot': 310, 'Samburu': 290, 'Marsabit': 280, 'Turkana': 280,
  'Garissa': 400, 'Wajir': 300, 'Mandera': 250,
};

export function initCounties(): County[] {
  return COUNTIES_SEED.map(c => ({
    ...c,
    count: 0, // Change this from the random math to exactly 0
  }));
}
/*
export function initCounties(): County[] {
  return COUNTIES_SEED.map(c => ({
    ...c,
    count: (SEED_COUNTS[c.n] || 200) + Math.floor(Math.random() * 200),
  }));
}
*/
// Kenya border polygon [lng, lat]
export const KENYA_BORDER: [number, number][] = [
  [34.0,4.62],[35.0,4.62],[36.2,4.62],[37.8,4.50],[39.2,4.00],[40.0,4.00],
  [40.6,4.18],[41.2,4.25],[41.9,4.00],[41.9,3.50],[41.9,2.80],[41.9,1.80],
  [41.5,0.80],[41.2,0.10],[41.0,-0.60],[41.0,-1.10],[41.4,-1.70],[41.5,-2.20],
  [41.0,-2.80],[40.8,-3.10],[40.5,-3.50],[40.0,-4.00],[39.8,-4.30],
  [39.5,-4.52],[39.2,-4.68],[38.8,-4.50],[38.4,-4.20],[38.0,-3.90],
  [37.5,-3.50],[37.0,-3.10],[36.8,-2.80],[36.4,-2.50],[35.9,-2.00],
  [35.5,-1.50],[34.9,-1.00],[34.6,-0.60],[34.2,-0.30],[34.0,0.00],
  [33.9,0.50],[33.9,1.00],[34.0,1.50],[34.0,2.20],[34.0,3.00],[34.0,4.00],
  [34.0,4.62],
];

// Ghost points to constrain Voronoi cells to Kenya's shape
export const VORONOI_GHOSTS: [number, number][] = [
  [42.5,4.8],[42.5,2.5],[42.5,0.0],[42.5,-2.0],[42.5,-4.5],
  [40.5,-5.5],[38.0,-5.5],[36.0,-5.5],[34.0,-5.5],[32.5,-3.0],
  [32.5,0.0],[32.5,2.5],[32.5,5.0],[35.5,5.5],[38.5,5.5],
];

export const COUNTY_NAMES = COUNTIES_SEED.map(c => c.n);
