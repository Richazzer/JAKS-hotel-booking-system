
import fs from 'node:fs';
import path from 'node:path';

const write = (filePath, content) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content.trimStart(), 'utf8');
  console.log('Saved:', filePath);
};

write('index.html', `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>JAKS HALL Mbezi — Luxury Event Destination</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Manrope:wght@300;400;500;600&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`);

write('src/types/jaks.ts', `
export type BookingStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type EventCategory = 'WEDDING' | 'CORPORATE' | 'CELEBRATION' | 'PRIVATE';

export type TourHotspotId =
  | 'exterior'
  | 'reception'
  | 'grand-hall'
  | 'stage'
  | 'seating'
  | 'facilities';

export interface VenueSpace {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  min_capacity: number | null;
  max_capacity: number | null;
  amenities: string[];
  seating_configurations: string[];
  is_active: boolean;
}

export interface EventPackage {
  id: number;
  code: string;
  name: string;
  tagline: string;
  base_price_tzs: number | null;
  per_guest_tzs: number | null;
  inclusions: string[];
  is_illustrative: boolean;
}

export interface BookingRecord {
  id: number;
  reference_number: string;
  venue_space_slug: string;
  event_type: EventCategory;
  event_date: string;
  guest_count: number;
  package_id: number | null;
  customer_name: string;
  phone: string;
  email: string;
  special_requests: string;
  status: BookingStatus;
  created_at: string;
}

export interface EnquiryRecord {
  id: number;
  reference_number: string;
  customer_name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  source: 'WEBSITE' | 'VIRTUAL_TOUR' | 'PACKAGES';
  status: 'NEW' | 'RESPONDED' | 'CLOSED';
  created_at: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: EventCategory | 'ARCHITECTURE';
  caption: string;
  media_type: 'PHOTO' | 'VIDEO';
  image_url: string | null;
  is_verified_venue_photo: boolean;
}

export interface SiteSettings {
  brand_name: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  maps_url: string;
}
`);

write('src/services/jaksApi.ts', `
import type {
  BookingRecord,
  BookingStatus,
  EnquiryRecord,
  EventPackage,
  GalleryItem,
  SiteSettings,
  VenueSpace,
} from '../types/jaks';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

const DEFAULT_SPACES: VenueSpace[] = [
  {
    id: 1,
    slug: 'grand-hall',
    name: 'The Grand Hall',
    subtitle: 'Signature Coffered Sanctuary',
    description:
      'Featuring glossy cream marble floors, recessed warm-gold LED ceiling coffers, tiered crystal chandeliers, and grand double arched doors.',
    min_capacity: null,
    max_capacity: null,
    amenities: ['Air Conditioning', 'Tiered Chandeliers', 'Private Courtyard Parking', '24/7 Security'],
    seating_configurations: ['Banquet Rounds', 'Royal Long Tables', 'Theatre Style', 'Cocktail Reception'],
    is_active: true,
  },
  {
    id: 2,
    slug: 'reception',
    name: 'The Reception Experience',
    subtitle: 'Arrival Portico & Foyer Lounge',
    description:
      'Guests arrive across the paved palm courtyard beneath the signature JAKS HALL portico into a warm, amber-lit reception gallery.',
    min_capacity: null,
    max_capacity: null,
    amenities: ['Covered Arrival Portico', 'Pendant Lighting Gallery', 'Dedicated Restroom Wing'],
    seating_configurations: ['Cocktail Lounge', 'Floral Welcome Arch'],
    is_active: true,
  },
  {
    id: 3,
    slug: 'conference',
    name: 'The Conference Experience',
    subtitle: 'Executive Summits & Corporate Gatherings',
    description:
      'Clean architectural acoustics, climate control, and unobstructed stage sightlines for leadership summits and gala evenings.',
    min_capacity: null,
    max_capacity: null,
    amenities: ['Elevated Stage', 'Climate Control', 'Secured Compound'],
    seating_configurations: ['Conference Theatre', 'Executive Boardroom', 'Gala Dinner'],
    is_active: true,
  },
];

const DEFAULT_PACKAGES: EventPackage[] = [
  {
    id: 1,
    code: 'PACKAGE 01',
    name: 'Essential',
    tagline: 'A simple venue arrangement for your event.',
    base_price_tzs: null,
    per_guest_tzs: null,
    inclusions: [
      'Exclusive Grand Hall access for approved event hours',
      'Full air conditioning & warm coffered ceiling lighting',
      'Secured paved courtyard parking & gate security',
    ],
    is_illustrative: true,
  },
  {
    id: 2,
    code: 'PACKAGE 02',
    name: 'Signature',
    tagline: 'An enhanced event experience with additional services.',
    base_price_tzs: null,
    per_guest_tzs: null,
    inclusions: [
      'Grand Hall, Reception Foyer & Courtyard arrival access',
      'Gold banquet chair & round table configuration',
      'Dedicated VIP preparation room',
      'Custom chandelier & stage illumination cues',
    ],
    is_illustrative: true,
  },
  {
    id: 3,
    code: 'PACKAGE 03',
    name: 'Prestige',
    tagline: 'A premium event arrangement with approved additional inclusions.',
    base_price_tzs: null,
    per_guest_tzs: null,
    inclusions: [
      'Full-property exclusivity across all JAKS HALL spaces',
      'Extended setup & rehearsal window',
      'Dedicated hospitality & concierge coordination',
      'Management-approved premium add-ons',
    ],
    is_illustrative: true,
  },
];

const DEFAULT_SETTINGS: SiteSettings = {
  brand_name: 'JAKS HALL',
  address: 'Mbezi, Dar es Salaam, Tanzania (Exact street pin set by management)',
  phone: '+255 700 000 000',
  whatsapp: '255700000000',
  email: 'concierge@jakshall.example',
  hours: 'Mon - Sun · 09:00 - 20:00 EAT',
  maps_url: 'https://maps.google.com/?q=Jaks+Hall+Mbezi+Dar+es+Salaam',
};

const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 1,
    title: 'Mbezi Exterior & Palm Courtyard',
    category: 'ARCHITECTURE',
    caption: 'Upload clean high-resolution exterior photography via /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 2,
    title: 'Coffered Ceiling & Crystal Chandeliers',
    category: 'ARCHITECTURE',
    caption: 'Upload clean high-resolution Grand Hall interior photos via /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 3,
    title: 'Gold Banquet Wedding Arrangement',
    category: 'WEDDING',
    caption: 'Upload verified wedding setup photography via /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 4,
    title: 'Floral Welcome Entrance',
    category: 'PRIVATE',
    caption: 'Upload verified entrance decor photos via /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 5,
    title: 'Reception Gallery & Pendant Lights',
    category: 'CELEBRATION',
    caption: 'Upload verified reception lounge photos via /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 6,
    title: 'Executive Conference Setup',
    category: 'CORPORATE',
    caption: 'Upload verified corporate event photography via /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
];

function readStore<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}

function writeStore<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('jaks_access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
  };
}

export async function fetchVenueSpaces(): Promise<VenueSpace[]> {
  if (!USE_MOCK) {
    const res = await fetch(API_BASE + '/venues/', { headers: getAuthHeaders() });
    if (res.ok) return res.json();
  }
  return DEFAULT_SPACES;
}

export async function fetchPackages(): Promise<EventPackage[]> {
  if (!USE_MOCK) {
    const res = await fetch(API_BASE + '/packages/', { headers: getAuthHeaders() });
    if (res.ok) return res.json();
  }
  return readStore('jaks_packages', DEFAULT_PACKAGES);
}

export async function savePackages(packages: EventPackage[]): Promise<void> {
  writeStore('jaks_packages', packages);
}

export async function fetchGallery(): Promise<GalleryItem[]> {
  if (!USE_MOCK) {
    const res = await fetch(API_BASE + '/gallery/', { headers: getAuthHeaders() });
    if (res.ok) return res.json();
  }
  return readStore('jaks_gallery', DEFAULT_GALLERY);
}

export async function saveGallery(items: GalleryItem[]): Promise<void> {
  writeStore('jaks_gallery', items);
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!USE_MOCK) {
    const res = await fetch(API_BASE + '/settings/', { headers: getAuthHeaders() });
    if (res.ok) return res.json();
  }
  return readStore('jaks_settings', DEFAULT_SETTINGS);
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  writeStore('jaks_settings', settings);
}

export async function fetchBookings(): Promise<BookingRecord[]> {
  if (!USE_MOCK) {
    const res = await fetch(API_BASE + '/bookings/', { headers: getAuthHeaders() });
    if (res.ok) return res.json();
  }
  return readStore<BookingRecord[]>('jaks_bookings', []);
}

export async function submitBookingEnquiry(
  payload: Omit<BookingRecord, 'id' | 'reference_number' | 'status' | 'created_at'>
): Promise<BookingRecord> {
  if (!USE_MOCK) {
    const res = await fetch(API_BASE + '/bookings/', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Unable to submit booking enquiry.');
    return res.json();
  }

  const all = await fetchBookings();
  const conflict = all.find(
    (b) =>
      b.event_date === payload.event_date &&
      b.venue_space_slug === payload.venue_space_slug &&
      b.status === 'CONFIRMED'
  );
  if (conflict) {
    throw new Error('This date is already confirmed for another event. Please choose another date.');
  }

  const newRecord: BookingRecord = {
    ...payload,
    id: Date.now(),
    reference_number: 'JAKS-' + String(Math.floor(10000 + Math.random() * 90000)),
    status: 'PENDING',
    created_at: new Date().toISOString(),
  };

  writeStore('jaks_bookings', [newRecord, ...all]);
  return newRecord;
}

export async function updateBookingStatus(id: number, status: BookingStatus): Promise<void> {
  if (!USE_MOCK) {
    await fetch(API_BASE + '/bookings/' + id + '/', {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return;
  }

  const all = await fetchBookings();
  const target = all.find((b) => b.id === id);
  if (!target) return;

  if (status === 'CONFIRMED') {
    const overlap = all.find(
      (b) =>
        b.id !== id &&
        b.event_date === target.event_date &&
        b.venue_space_slug === target.venue_space_slug &&
        b.status === 'CONFIRMED'
    );
    if (overlap) {
      throw new Error('Conflict: ' + target.event_date + ' already has a confirmed booking.');
    }
  }

  writeStore(
    'jaks_bookings',
    all.map((b) => (b.id === id ? { ...b, status } : b))
  );
}

export async function fetchEnquiries(): Promise<EnquiryRecord[]> {
  return readStore<EnquiryRecord[]>('jaks_enquiries', []);
}

export async function submitGeneralEnquiry(
  payload: Omit<EnquiryRecord, 'id' | 'reference_number' | 'status' | 'created_at'>
): Promise<EnquiryRecord> {
  const all = await fetchEnquiries();
  const record: EnquiryRecord = {
    ...payload,
    id: Date.now(),
    reference_number: 'ENQ-' + String(Math.floor(10000 + Math.random() * 90000)),
    status: 'NEW',
    created_at: new Date().toISOString(),
  };
  writeStore('jaks_enquiries', [record, ...all]);
  return record;
}
`);

write('src/engine3d/JaksHallScene.ts', `
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import type { TourHotspotId } from '../types/jaks';

export interface HotspotInfo {
  id: TourHotspotId;
  label: string;
  subtitle: string;
  camPos: [number, number, number];
  target: [number, number, number];
}

export const JAKS_HOTSPOTS: HotspotInfo[] = [
  {
    id: 'exterior',
    label: 'Exterior & Courtyard',
    subtitle: 'Signature curved maroon roof, white & charcoal portico, and palm courtyard in Mbezi.',
    camPos: [0, 6.5, 42],
    target: [0, 4.5, 16],
  },
  {
    id: 'reception',
    label: 'Reception Foyer',
    subtitle: 'Cream marble arrival hall with amber pendant lamps and warm coffered ceiling.',
    camPos: [-6, 2.8, 17],
    target: [-10, 2.4, 9],
  },
  {
    id: 'grand-hall',
    label: 'Grand Hall',
    subtitle: 'Glossy ivory marble sanctuary with golden recessed ceiling coffers & tiered chandeliers.',
    camPos: [0, 4.4, 14.5],
    target: [0, 3.2, -10],
  },
  {
    id: 'stage',
    label: 'Stage & Arch',
    subtitle: 'White floral ceremonial arch, elevated stage platform, and glowing sparkle backdrop.',
    camPos: [0, 3.2, -4.5],
    target: [0, 2.8, -17.5],
  },
  {
    id: 'seating',
    label: 'Banquet Seating',
    subtitle: 'White-draped banquet rounds paired with gold chairs and tall candelabras.',
    camPos: [7.8, 2.3, 4.5],
    target: [3.2, 1.1, -2.5],
  },
  {
    id: 'facilities',
    label: 'Facilities Wing',
    subtitle: 'Mahogany stall doors, white vessel basins, and backlit mirror gallery.',
    camPos: [14.5, 2.2, 13.5],
    target: [14.5, 1.8, 7.5],
  },
];

export class JaksHallScene {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private heroMode: boolean;
  private animationId = 0;
  private clock = new THREE.Clock();

  constructor(container: HTMLElement, onReady?: () => void, heroMode = false) {
    this.container = container;
    this.heroMode = heroMode;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(heroMode ? '#101010' : '#0f172a');
    this.scene.fog = new THREE.FogExp2(heroMode ? '#101010' : '#111827', 0.0085);

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 240);
    if (heroMode) {
      this.camera.position.set(11, 5.2, 15.5);
    } else {
      this.camera.position.set(0, 6.5, 42);
    }

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.maxPolarAngle = Math.PI / 2.02;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 64;
    this.controls.target.set(0, 3.6, heroMode ? -6 : 16);

    if (heroMode) {
      this.controls.enabled = false;
    }

    this.buildLighting();
    this.buildMbeziCourtyardAndExterior();
    this.buildInteriorGrandHall();
    this.buildCofferedCeilingAndChandeliers();
    this.buildStageAndBanquetSeating();
    this.buildReceptionAndFacilities();

    window.addEventListener('resize', this.handleResize);
    this.animate();

    if (onReady) setTimeout(onReady, 220);
  }

  private createSignTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 116px Manrope, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JAKS   HALL', canvas.width / 2, canvas.height / 2 + 4);
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  private buildLighting(): void {
    this.scene.add(new THREE.HemisphereLight('#fff7ed', '#25221e', 0.85));

    const sun = new THREE.DirectionalLight('#fff5e4', 1.55);
    sun.position.set(18, 28, 32);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    this.scene.add(sun);
  }

  private buildMbeziCourtyardAndExterior(): void {
    // Paved Interlocking Brick Courtyard (matching 1/3 & 2/3 aerials)
    const courtyard = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.88 })
    );
    courtyard.rotation.x = -Math.PI / 2;
    courtyard.position.set(0, -0.04, 24);
    courtyard.receiveShadow = true;
    this.scene.add(courtyard);

    // Front White Stucco Facade & Charcoal Vertical Pilasters (3/3 & 10/10)
    const whitePlaster = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.72 });
    const charcoal = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5 });
    const darkGlass = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.12,
      metalness: 0.85,
    });
    const maroonRoof = new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.6 });

    // Left & Right Two-Story Wings flanking the portico
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(11, 8.8, 1.2), whitePlaster);
    wingL.position.set(-10.5, 4.4, 20);
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(11, 8.8, 1.2), whitePlaster);
    wingR.position.set(10.5, 4.4, 20);
    this.scene.add(wingL, wingR);

    // Charcoal Columns across front facade
    for (const px of [-15.5, -10.5, -5.2, -3.2, 3.2, 5.2, 10.5, 15.5]) {
      const h = Math.abs(px) < 4 ? 11.4 : 9.2;
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.85, h, 1.65), charcoal);
      pilaster.position.set(px, h / 2, 20.2);
      pilaster.castShadow = true;
      this.scene.add(pilaster);
    }

    // Tall Central Entrance Portico with Red JAKS HALL Sign & Dark Tinted Glass
    const porticoHeader = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.7, 2.2), whitePlaster);
    porticoHeader.position.set(0, 10.6, 20.5);
    this.scene.add(porticoHeader);

    const signPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 1.35),
      new THREE.MeshBasicMaterial({ map: this.createSignTexture() })
    );
    signPlane.position.set(0, 10.6, 21.62);
    this.scene.add(signPlane);

    // Tinted Glass Curtain Windows (Central Portico + Side Wings)
    for (const wy of [5.4, 8.0]) {
      const centerWin = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.8, 0.2), darkGlass);
      centerWin.position.set(0, wy, 20.4);
      this.scene.add(centerWin);
    }
    for (const wx of [-12.5, -8.2, 8.2, 12.5]) {
      for (const wy of [2.8, 6.2]) {
        const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.7, 0.2), darkGlass);
        sideWin.position.set(wx, wy, 20.65);
        this.scene.add(sideWin);
      }
    }

    // Curved Terracotta-Maroon Barrel Vault Roof (1/3, 2/3)
    const roofGeo = new THREE.CylinderGeometry(19, 19, 41, 32, 1, false, -Math.PI / 4, Math.PI / 2);
    roofGeo.rotateZ(Math.PI / 2);
    roofGeo.rotateY(Math.PI / 2);
    roofGeo.scale(1.0, 0.22, 1.0);
    const roof = new THREE.Mesh(roofGeo, maroonRoof);
    roof.position.set(0, 6.8, 0);
    roof.castShadow = true;
    this.scene.add(roof);

    // Terracotta Potted Palms at Entrance + Tall Mbezi Palms
    const potMat = new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.7 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.75 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });

    for (const px of [-4.4, -2.6, 2.6, 4.4]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.6, 12), potMat);
      pot.position.set(px, 0.3, 21.5);
      const bush = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.4, 8), leafMat);
      bush.position.set(px, 1.1, 21.5);
      this.scene.add(pot, bush);
    }

    for (const [tx, tz] of [[-19, 24], [19, 24], [-21, 14], [21, 14]]) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.38, 9.5, 8), trunkMat);
      trunk.position.set(tx, 4.75, tz);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), leafMat);
      crown.scale.set(1.2, 0.55, 1.2);
      crown.position.set(tx, 9.5, tz);
      this.scene.add(trunk, crown);
    }
  }

  private buildInteriorGrandHall(): void {
    // Polished Cream / Ivory Marble Floor (2/10, 4/10)
    const marbleFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(33, 40),
      new THREE.MeshStandardMaterial({
        color: '#f3ead8',
        roughness: 0.14,
        metalness: 0.12,
      })
    );
    marbleFloor.rotation.x = -Math.PI / 2;
    marbleFloor.position.set(0, 0.01, 0);
    marbleFloor.receiveShadow = true;
    this.scene.add(marbleFloor);

    // Bright Warm White Interior Walls (2/10)
    const wallMat = new THREE.MeshStandardMaterial({ color: '#f8f5ef', roughness: 0.72 });
    const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9.5, 40), wallMat);
    leftW.position.set(-16.2, 4.75, 0);
    const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9.5, 40), wallMat);
    rightW.position.set(16.2, 4.75, 0);
    const backW = new THREE.Mesh(new THREE.BoxGeometry(33, 9.5, 0.5), wallMat);
    backW.position.set(0, 4.75, -19.8);
    this.scene.add(leftW, rightW, backW);

    // Grand Double Arched Mahogany Entrance Doors (2/10 & Enock Mayao)
    const mahogany = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.35 });
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.4, 0.4), mahogany);
    doorFrame.position.set(0, 2.2, 19.6);
    this.scene.add(doorFrame);

    // Sheer White Drapery Backdrop along walls (2/10, 3/10)
    const drapeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 });
    for (const x of [-15.8, 15.8]) {
      const drape = new THREE.Mesh(new THREE.PlaneGeometry(34, 8.6), drapeMat);
      drape.position.set(x, 4.4, -1);
      drape.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
      this.scene.add(drape);
    }
  }

  private buildCofferedCeilingAndChandeliers(): void {
    // Iconic White Coffered Ceiling with Warm Amber LED Cove Lighting (2/10, 4/10, Widmel Maguya)
    const ceilingBase = new THREE.Mesh(
      new THREE.PlaneGeometry(33, 40),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55, side: THREE.DoubleSide })
    );
    ceilingBase.rotation.x = Math.PI / 2;
    ceilingBase.position.y = 9.4;
    this.scene.add(ceilingBase);

    const goldGlowMat = new THREE.MeshBasicMaterial({ color: '#fbbf24' });
    const acVentMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5 });

    for (const cx of [-8.5, 0, 8.5]) {
      for (const cz of [-11, 0, 11]) {
        const cofferRim = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 7.6), goldGlowMat);
        cofferRim.position.set(cx, 9.24, cz);
        this.scene.add(cofferRim);

        const cofferCap = new THREE.Mesh(
          new THREE.BoxGeometry(5.8, 0.3, 7.0),
          new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 })
        );
        cofferCap.position.set(cx, 9.2, cz);
        this.scene.add(cofferCap);

        // White Ceiling Cassette AC units (visible in 2/10 & Widmel Maguya)
        if (cx !== 0) {
          const ac = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 1.4), acVentMat);
          ac.position.set(cx, 9.04, cz);
          this.scene.add(ac);
        }
      }
    }

    // 3 Tiered Golden Crystal Chandeliers along the center hall (2/10, 3/10, Widmel)
    const goldRing = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#d97706',
      emissiveIntensity: 0.7,
      metalness: 0.7,
      roughness: 0.25,
    });
    const crystal = new THREE.MeshBasicMaterial({ color: '#fef3c7' });

    for (const cz of [-11, 0, 11]) {
      const chGroup = new THREE.Group();
      chGroup.position.set(0, 8.2, cz);

      const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.1, 0.55, 20), goldRing);
      const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.65, 0.55, 18), goldRing);
      tier2.position.y = -0.55;
      const tier3 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), crystal);
      tier3.position.y = -1.05;

      const light = new THREE.PointLight('#fde68a', 2.6, 26, 1.35);
      light.position.y = -0.8;

      chGroup.add(tier1, tier2, tier3, light);
      this.scene.add(chGroup);
    }
  }

  private buildStageAndBanquetSeating(): void {
    // Stage & White Floral Arch (3/10 & Enock Mayao)
    const stageDeck = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.55, 5.5),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 })
    );
    stageDeck.position.set(0, 0.28, -16.8);
    stageDeck.receiveShadow = true;
    this.scene.add(stageDeck);

    const couch = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.0, 1.1),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65 })
    );
    couch.position.set(0, 1.05, -17.2);
    this.scene.add(couch);

    const floralMat = new THREE.MeshStandardMaterial({ color: '#dcfce7', roughness: 0.8 });
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.7, 0.7), floralMat);
    archTop.position.set(0, 4.4, -18.2);
    const archL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.2, 0.65), floralMat);
    archL.position.set(-4.0, 2.3, -18.2);
    const archR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.2, 0.65), floralMat);
    archR.position.set(4.0, 2.3, -18.2);
    this.scene.add(archTop, archL, archR);

    // Banquet Round Tables + Gold Chairs + Gold Candelabras (3/10)
    const tableCloth = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
    const goldChair = new THREE.MeshStandardMaterial({
      color: '#eab308',
      metalness: 0.65,
      roughness: 0.3,
    });

    const tableCoords: [number, number][] = [
      [-8, -8], [-8, 0], [-8, 8],
      [8, -8], [8, 0], [8, 8],
    ];

    for (const [tx, tz] of tableCoords) {
      const grp = new THREE.Group();
      grp.position.set(tx, 0, tz);

      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 0.8, 24), tableCloth);
      tbl.position.y = 0.4;
      tbl.castShadow = true;
      tbl.receiveShadow = true;

      const candelabra = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.85, 12), goldChair);
      candelabra.position.y = 1.2;
      grp.add(tbl, candelabra);

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.96, 0.44), goldChair);
        chair.position.set(Math.cos(a) * 2.1, 0.48, Math.sin(a) * 2.1);
        chair.lookAt(0, 0.48, 0);
        chair.castShadow = true;
        grp.add(chair);
      }
      this.scene.add(grp);
    }
  }

  private buildReceptionAndFacilities(): void {
    // Left Reception Foyer Pendant Lamps (4/10)
    const pendantMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
    for (const pz of [9, 13, 17]) {
      const pendant = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.45, 12), pendantMat);
      pendant.position.set(-11, 4.5, pz);
      this.scene.add(pendant);
    }

    // Right Facilities Gallery: Mahogany Doors & White Vessel Basins (9/10)
    const mahogany = new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.35 });
    const basinMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 });

    for (const fz of [6, 9, 12]) {
      const stallDoor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 1.1), mahogany);
      stallDoor.position.set(15.6, 1.2, fz);
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.28, 16), basinMat);
      basin.position.set(13.2, 0.9, fz);
      this.scene.add(stallDoor, basin);
    }
  }

  public focusHotspot(id: TourHotspotId): HotspotInfo {
    const info = JAKS_HOTSPOTS.find((h) => h.id === id) ?? JAKS_HOTSPOTS[0];
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    gsap.to(this.camera.position, {
      x: info.camPos[0], y: info.camPos[1], z: info.camPos[2], duration: 1.5, ease: 'power3.inOut',
    });
    gsap.to(this.controls.target, {
      x: info.target[0], y: info.target[1], z: info.target[2], duration: 1.5, ease: 'power3.inOut',
    });
    return info;
  }

  public resetToEntrance(): void {
    this.focusHotspot('exterior');
  }

  private handleResize = (): void => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private animate = (): void => {
    this.animationId = requestAnimationFrame(this.animate);
    if (this.heroMode) {
      const t = this.clock.getElapsedTime();
      this.camera.position.x = Math.sin(t * 0.16) * 9.5;
      this.camera.position.z = 13.5 + Math.cos(t * 0.14) * 3.5;
      this.camera.lookAt(0, 3.6, -8);
    } else {
      this.controls.update();
    }
    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);
    cancelAnimationFrame(this.animationId);
    window.removeEventListener('resize', this.handleResize);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
`);

write('src/index.css', `
:root {
  --obsidian: #101010;
  --charcoal: #25221e;
  --champagne: #c6a66b;
  --champagne-soft: rgba(198, 166, 107, 0.16);
  --ivory: #f4efe6;
  --white: #ffffff;
  --muted: rgba(244, 239, 230, 0.68);
  --border: rgba(244, 239, 230, 0.14);
  --font-serif: 'Cormorant Garamond', Georgia, serif;
  --font-sans: 'Manrope', system-ui, -apple-system, sans-serif;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }

body {
  background: var(--obsidian);
  color: var(--ivory);
  font-family: var(--font-sans);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}

h1, h2, h3, .font-serif {
  font-family: var(--font-serif);
  font-weight: 500;
  letter-spacing: -0.01em;
}

a { color: inherit; text-decoration: none; }
.container { width: min(1240px, 90vw); margin: 0 auto; }

.eyebrow {
  font-size: 11px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--champagne);
  display: block;
  margin-bottom: 14px;
}

/* Smooth Scroll Reveal Animations (Responsive desktop & mobile) */
.reveal-item {
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1), transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
}
.reveal-item.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.btn-luxury {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 28px;
  border-radius: 999px;
  background: var(--champagne);
  color: var(--obsidian);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border: 1px solid var(--champagne);
  cursor: pointer;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), background 0.28s ease;
}

.btn-luxury:hover { transform: scale(1.03); background: #d5b87f; }
.btn-luxury:active { transform: scale(0.97); }

.btn-luxury-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 28px;
  border-radius: 999px;
  background: rgba(16, 16, 16, 0.55);
  backdrop-filter: blur(8px);
  color: var(--ivory);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border: 1px solid rgba(244, 239, 230, 0.32);
  cursor: pointer;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.28s ease, background 0.28s ease;
}

.btn-luxury-outline:hover {
  transform: scale(1.03);
  border-color: var(--champagne);
  background: var(--champagne-soft);
}

.btn-luxury.compact, .btn-luxury-outline.compact { padding: 10px 20px; font-size: 11px; }

.jaks-nav {
  position: fixed; top: 0; left: 0; right: 0; z-index: 40;
  padding: 18px 5vw;
  display: flex; align-items: center; justify-content: space-between;
  background: rgba(16, 16, 16, 0.72);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--border);
  transition: background 0.3s ease;
}

.jaks-logo { font-family: var(--font-serif); font-size: 24px; letter-spacing: 0.18em; color: var(--white); }
.jaks-nav-links { display: flex; align-items: center; gap: 26px; font-size: 13px; color: var(--muted); }
.jaks-nav-links a { transition: color 0.25s ease; }
.jaks-nav-links a:hover, .jaks-nav-links a.active { color: var(--champagne); }

.mobile-menu-btn {
  display: none; background: transparent; border: 1px solid var(--border);
  color: var(--ivory); border-radius: 999px; padding: 8px 12px; cursor: pointer;
}

@media (max-width: 980px) {
  .jaks-nav-links { display: none; }
  .mobile-menu-btn { display: inline-flex; }
}

.mobile-drawer {
  position: fixed; inset: 0; z-index: 50; background: var(--obsidian);
  padding: 32px 7vw; display: flex; flex-direction: column; gap: 22px; overflow-y: auto;
  animation: fadeSlideIn 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
.mobile-drawer a { font-family: var(--font-serif); font-size: 30px; color: var(--ivory); }

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Live 3D Cinematic Hero */
.hero-luxury {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: 120px 0 80px;
  overflow: hidden;
  background: var(--obsidian);
}
.hero-3d-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.62;
}
.hero-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: linear-gradient(90deg, rgba(16, 16, 16, 0.94) 0%, rgba(16, 16, 16, 0.72) 55%, rgba(16, 16, 16, 0.35) 100%);
}
.hero-inner { position: relative; z-index: 2; max-width: 780px; }
.hero-luxury h1 { font-size: clamp(2.6rem, 6vw, 5.1rem); line-height: 1.03; color: var(--white); margin-bottom: 22px; }
.hero-lead { font-size: 17px; color: var(--muted); max-width: 560px; margin-bottom: 36px; }
.hero-actions { display: flex; gap: 16px; flex-wrap: wrap; }

.page-hero { padding: 148px 0 64px; border-bottom: 1px solid var(--border); }
.editorial-section { padding: 96px 0; border-top: 1px solid var(--border); }

@media (max-width: 640px) {
  .editorial-section { padding: 68px 0; }
  .hero-luxury { min-height: 92vh; padding: 110px 0 64px; }
}

.two-col-editorial { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 56px; align-items: start; }
@media (max-width: 860px) { .two-col-editorial { grid-template-columns: 1fr; gap: 32px; } }

.architectural-frame {
  aspect-ratio: 4 / 3; border-radius: 18px;
  background: radial-gradient(circle at 30% 30%, rgba(198, 166, 107, 0.22), transparent 60%),
    linear-gradient(145deg, #25221e, #12110f);
  border: 1px solid rgba(198, 166, 107, 0.24);
  display: flex; flex-direction: column; justify-content: flex-end; padding: 28px;
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease;
}
.architectural-frame:hover {
  transform: translateY(-4px);
  border-color: rgba(198, 166, 107, 0.55);
}
.architectural-frame span { font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--champagne); }
.architectural-frame p { font-family: var(--font-serif); font-size: 24px; color: var(--ivory); margin-top: 6px; }

.section-heading { font-size: clamp(2.1rem, 4vw, 3.4rem); line-height: 1.1; color: var(--white); margin-bottom: 18px; }
.section-copy { color: var(--muted); font-size: 16px; max-width: 560px; margin-bottom: 28px; }

.three-col-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 28px; margin-top: 36px; }
.four-col-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 22px; margin-top: 36px; }
.gallery-preview-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; margin: 36px 0; }

.luxury-panel {
  border-radius: 18px; background: linear-gradient(160deg, #1b1916, #121110);
  padding: 30px; border: 1px solid var(--border);
  transition: border-color 0.35s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.luxury-panel:hover { border-color: rgba(198, 166, 107, 0.48); transform: translateY(-4px); }
.luxury-panel h3 { font-size: 28px; color: var(--white); margin-bottom: 10px; }
.luxury-panel p { font-size: 14px; color: var(--muted); }

.cta-band {
  text-align: center; padding: 112px 0;
  background: radial-gradient(circle at 50% 50%, rgba(198, 166, 107, 0.14), transparent 60%);
  border-top: 1px solid var(--border);
}

.jaks-footer { border-top: 1px solid var(--border); padding: 72px 0 40px; background: #0c0c0c; }
.footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 40px; margin-bottom: 48px; }
@media (max-width: 768px) { .footer-grid { grid-template-columns: 1fr; } }
.footer-bottom {
  padding-top: 24px; border-top: 1px solid var(--border);
  display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px;
  font-size: 12px; color: var(--muted);
}

.field-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 18px; }
.field-group label { font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--champagne); }
.field-input, .field-select, .field-textarea {
  width: 100%; padding: 13px 16px; border-radius: 12px;
  background: #171513; border: 1px solid var(--border);
  color: var(--ivory); font-family: var(--font-sans); font-size: 14px; outline: none;
}
.field-input:focus, .field-select:focus, .field-textarea:focus { border-color: var(--champagne); }

.chip-filter {
  padding: 9px 18px; border-radius: 999px; background: transparent;
  border: 1px solid var(--border); color: var(--muted); font-size: 12px; cursor: pointer;
}
.chip-filter.active, .chip-filter:hover {
  border-color: var(--champagne); color: var(--ivory); background: var(--champagne-soft);
}

.calendar-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; margin-top: 16px; }
.cal-day {
  padding: 10px 6px; border-radius: 10px; border: 1px solid var(--border);
  background: #171513; color: var(--ivory); font-size: 12px; text-align: center; cursor: pointer;
}
.cal-day.selected { border-color: var(--champagne); background: var(--champagne); color: var(--obsidian); font-weight: 600; }
.cal-day.confirmed { opacity: 0.4; cursor: not-allowed; background: #2d1616; text-decoration: line-through; }
.cal-day.pending { border-color: rgba(198, 166, 107, 0.65); }

.admin-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 18px; }
.admin-table th, .admin-table td { padding: 14px 12px; border-bottom: 1px solid var(--border); text-align: left; }
.admin-table th { color: var(--champagne); font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; }

.status-badge {
  display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600;
  border: 1px solid var(--border);
}
.status-badge.CONFIRMED { border-color: #10b981; color: #6ee7b7; }
.status-badge.PENDING { border-color: var(--champagne); color: var(--champagne); }
.status-badge.APPROVED { border-color: #60a5fa; color: #93c5fd; }

.tour-shell { position: fixed; inset: 0; background: var(--obsidian); overflow: hidden; }
.tour-canvas { position: absolute; inset: 0; cursor: grab; }
.tour-canvas:active { cursor: grabbing; }
.tour-intro-overlay {
  position: fixed; inset: 0; z-index: 30; background: rgba(16, 16, 16, 0.88);
  backdrop-filter: blur(16px); display: grid; place-items: center; text-align: center; padding: 24px;
}
.tour-topbar {
  position: fixed; top: 20px; left: 24px; right: 24px; z-index: 20;
  display: flex; justify-content: space-between; align-items: center; gap: 12px; pointer-events: none;
}
.tour-topbar > * { pointer-events: auto; }
.tour-pill {
  display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 999px;
  background: rgba(16, 16, 16, 0.78); backdrop-filter: blur(12px);
  border: 1px solid var(--border); color: var(--ivory); font-size: 12px; cursor: pointer;
}
.tour-bottom-dock {
  position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 20;
  width: min(1040px, 94vw); display: flex; justify-content: space-between; align-items: center;
  gap: 14px; flex-wrap: wrap; padding: 14px 20px; border-radius: 28px;
  background: rgba(16, 16, 16, 0.84); backdrop-filter: blur(14px);
  border: 1px solid rgba(198, 166, 107, 0.35);
}
.hotspot-row { display: flex; gap: 8px; flex-wrap: wrap; }
.hotspot-btn {
  padding: 8px 14px; border-radius: 999px; background: transparent;
  border: 1px solid var(--border); color: var(--muted); font-size: 12px; cursor: pointer;
  transition: all 0.25s ease;
}
.hotspot-btn.active, .hotspot-btn:hover {
  border-color: var(--champagne); color: var(--ivory); background: var(--champagne-soft);
}
`);

write('src/components/Layout.tsx', `
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="jaks-nav">
        <Link to="/" className="jaks-logo">JAKS HALL</Link>

        <nav className="jaks-nav-links">
          <NavLink to="/venue">The Venue</NavLink>
          <NavLink to="/experiences">Experiences</NavLink>
          <NavLink to="/gallery">Gallery</NavLink>
          <NavLink to="/packages">Packages</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <Link to="/booking" className="btn-luxury compact">
            <span>Reserve Your Date</span>
            <ArrowUpRight size={14} />
          </Link>
        </nav>

        <button type="button" className="mobile-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu size={18} />
        </button>
      </header>

      {open && (
        <div className="mobile-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="jaks-logo">JAKS HALL</span>
            <button type="button" className="mobile-menu-btn" style={{ display: 'inline-flex' }} onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <Link to="/" onClick={() => setOpen(false)}>Home</Link>
          <Link to="/venue" onClick={() => setOpen(false)}>The Venue</Link>
          <Link to="/virtual-tour" onClick={() => setOpen(false)}>3D Virtual Tour</Link>
          <Link to="/experiences" onClick={() => setOpen(false)}>Experiences</Link>
          <Link to="/gallery" onClick={() => setOpen(false)}>Gallery</Link>
          <Link to="/packages" onClick={() => setOpen(false)}>Packages</Link>
          <Link to="/contact" onClick={() => setOpen(false)}>Contact</Link>
          <Link to="/booking" className="btn-luxury" onClick={() => setOpen(false)}>Reserve Your Date</Link>
        </div>
      )}
    </>
  );
}

export function Footer() {
  return (
    <footer className="jaks-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="jaks-logo" style={{ marginBottom: 12 }}>JAKS HALL</div>
            <p style={{ color: 'var(--muted)', maxWidth: 340, fontSize: 14 }}>
              Mbezi, Dar es Salaam. One destination. Every occasion. Crafted for weddings,
              executive summits, and milestone gatherings.
            </p>
          </div>

          <div>
            <span className="eyebrow">Navigation</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: 'var(--muted)' }}>
              <Link to="/venue">The Venue</Link>
              <Link to="/virtual-tour">3D Virtual Tour</Link>
              <Link to="/experiences">Experiences</Link>
              <Link to="/packages">Packages</Link>
            </div>
          </div>

          <div>
            <span className="eyebrow">Enquiries</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: 'var(--muted)' }}>
              <Link to="/booking">Reserve Your Date</Link>
              <Link to="/contact">Contact & Directions</Link>
              <Link to="/admin">Management Portal</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} JAKS HALL Mbezi. All rights reserved.</span>
          <span>Privacy Policy · Terms of Hospitality</span>
        </div>
      </div>
    </footer>
  );
}
`);

write('src/pages/HomePage.tsx', `
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowUpRight, Compass } from 'lucide-react';
import { Navbar, Footer } from '../components/Layout';
import { JaksHallScene } from '../engine3d/JaksHallScene';

const EXPERIENCES = [
  { title: 'Weddings', copy: 'Celebrate your most important day.' },
  { title: 'Corporate Events', copy: 'Host meaningful gatherings.' },
  { title: 'Celebrations', copy: 'Make every milestone memorable.' },
  { title: 'Private Events', copy: 'Create extraordinary occasions.' },
];

const GALLERY_SLOTS = [
  'Mbezi Palm Courtyard & Portico',
  'Coffered Golden Ceiling & Chandeliers',
  'Gold Banquet Wedding Setting',
  'Reception Gallery & Pendant Lighting',
  'Floral Entrance Framing',
  'Executive Conference Staging',
];

export function HomePage() {
  const hero3dRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let scene: JaksHallScene | null = null;
    if (hero3dRef.current) {
      scene = new JaksHallScene(hero3dRef.current, undefined, true);
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.95, stagger: 0.14, ease: 'power3.out' }
      );
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('.reveal-item').forEach((el) => observer.observe(el));

    return () => {
      scene?.dispose();
      ctx.revert();
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <Navbar />

      {/* Section A: Cinematic Live 3D Hero */}
      <section className="hero-luxury">
        <div className="hero-3d-backdrop" ref={hero3dRef} />
        <div className="hero-scrim" />

        <div className="container hero-inner">
          <span className="eyebrow hero-stagger">THE ART OF CELEBRATION · MBEZI, DAR ES SALAAM</span>
          <h1 className="hero-stagger">Where Extraordinary Moments Find Their Place.</h1>
          <p className="hero-lead hero-stagger">
            Discover a destination designed for unforgettable celebrations, elegant gatherings and
            exceptional experiences.
          </p>
          <div className="hero-actions hero-stagger">
            <Link to="/virtual-tour" className="btn-luxury">
              <Compass size={15} />
              <span>Explore in 3D</span>
            </Link>
            <Link to="/venue" className="btn-luxury-outline">
              <span>Explore the Venue</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Section B: Introduction */}
      <section className="editorial-section">
        <div className="container two-col-editorial">
          <div className="architectural-frame reveal-item">
            <span>JAKS HALL MBEZI · ARCHITECTURAL IDENTITY</span>
            <p>Made for remarkable moments.</p>
          </div>
          <div className="reveal-item">
            <span className="eyebrow">BEYOND THE ORDINARY</span>
            <h2 className="section-heading">An Experience Worth Remembering.</h2>
            <p className="section-copy">
              One destination. Every occasion. From the palm-lined Mbezi arrival courtyard to the
              glossy marble hall beneath glowing golden coffers, every proportion feels composed.
            </p>
            <Link to="/experiences" className="btn-luxury-outline">
              <span>Discover Our Experiences</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Section C: Discover the Venue */}
      <section className="editorial-section">
        <div className="container">
          <div className="reveal-item">
            <span className="eyebrow">THE SPACES</span>
            <h2 className="section-heading">Discover the Venue</h2>
          </div>
          <div className="three-col-grid">
            <div className="luxury-panel reveal-item">
              <h3>The Grand Hall</h3>
              <p>Cream marble floors, tiered golden chandeliers, and recessed warm ceiling coffers.</p>
            </div>
            <div className="luxury-panel reveal-item">
              <h3>The Reception Experience</h3>
              <p>An inviting foyer and palm courtyard tailored for graceful guest arrivals.</p>
            </div>
            <div className="luxury-panel reveal-item">
              <h3>The Conference Experience</h3>
              <p>Climate-controlled acoustic clarity and refined staging for corporate summits.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section D: Experiences */}
      <section className="editorial-section">
        <div className="container">
          <div className="reveal-item">
            <span className="eyebrow">CURATED OCCASIONS</span>
            <h2 className="section-heading">Every Moment, Elevated.</h2>
          </div>
          <div className="four-col-grid">
            {EXPERIENCES.map((exp) => (
              <Link key={exp.title} to="/experiences" className="luxury-panel reveal-item">
                <h3>{exp.title}</h3>
                <p>{exp.copy}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section E: Virtual Venue Experience */}
      <section className="editorial-section">
        <div className="container two-col-editorial">
          <div className="reveal-item">
            <span className="eyebrow">INTERACTIVE 3D WALKTHROUGH</span>
            <h2 className="section-heading">Step Inside Before You Arrive.</h2>
            <p className="section-copy">
              Orbit the Mbezi exterior, glide through the portico into the Grand Hall, inspect the
              floral stage, banquet seating, and facilities wing in real time.
            </p>
            <Link to="/virtual-tour" className="btn-luxury">
              <Compass size={16} />
              <span>Enter 3D Virtual Tour</span>
            </Link>
          </div>
          <div className="architectural-frame reveal-item">
            <span>3D VIRTUAL EXPERIENCE</span>
            <p>Exterior Courtyard · Grand Hall · Stage · Seating · Facilities</p>
          </div>
        </div>
      </section>

      {/* Section F: Gallery Preview */}
      <section className="editorial-section">
        <div className="container">
          <div className="reveal-item">
            <span className="eyebrow">VISUAL ARCHIVE</span>
            <h2 className="section-heading">Curated Moments</h2>
          </div>
          <div className="gallery-preview-grid">
            {GALLERY_SLOTS.map((label) => (
              <div key={label} className="architectural-frame reveal-item" style={{ aspectRatio: '16 / 10' }}>
                <span>Verified Venue Media</span>
                <p style={{ fontSize: 20 }}>{label}</p>
              </div>
            ))}
          </div>
          <Link to="/gallery" className="btn-luxury-outline reveal-item">
            <span>Explore Full Gallery</span>
          </Link>
        </div>
      </section>

      {/* Section G: Booking CTA */}
      <section className="cta-band">
        <div className="container reveal-item">
          <span className="eyebrow">RESERVATIONS</span>
          <h2 className="section-heading" style={{ maxWidth: 680, margin: '0 auto 28px' }}>
            Your Occasion Deserves an Exceptional Setting.
          </h2>
          <Link to="/booking" className="btn-luxury">
            <span>Enquire About Your Event</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
`);

write('src/pages/VirtualTourPage.tsx', `
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Maximize2, RotateCcw, VolumeX } from 'lucide-react';
import { JAKS_HOTSPOTS, JaksHallScene, type HotspotInfo } from '../engine3d/JaksHallScene';
import type { TourHotspotId } from '../types/jaks';

export function VirtualTourPage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<JaksHallScene | null>(null);

  const [entered, setEntered] = useState(false);
  const [loadingScene, setLoadingScene] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState<HotspotInfo>(JAKS_HOTSPOTS[0]);

  useEffect(() => {
    if (!hostRef.current) return;
    const hall = new JaksHallScene(hostRef.current, () => setLoadingScene(false), false);
    sceneRef.current = hall;
    return () => {
      hall.dispose();
      sceneRef.current = null;
    };
  }, []);

  function handleSelectHotspot(id: TourHotspotId) {
    if (!sceneRef.current) return;
    const next = sceneRef.current.focusHotspot(id);
    setActiveHotspot(next);
  }

  function handleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  return (
    <div className="tour-shell">
      <div className="tour-canvas" ref={hostRef} />

      {!entered && (
        <div className="tour-intro-overlay">
          <div>
            <span className="eyebrow">JAKS HALL MBEZI · VIRTUAL TOUR</span>
            <h1 className="section-heading" style={{ marginBottom: 12 }}>
              An Experience Beyond Expectations.
            </h1>
            <p style={{ color: 'var(--muted)', maxWidth: 460, margin: '0 auto 28px', fontSize: 15 }}>
              {loadingScene
                ? 'Preparing 3D architectural environment...'
                : 'Start in the Mbezi palm courtyard, enter the Grand Hall, and inspect seating.'}
            </p>
            <button
              type="button"
              className="btn-luxury"
              disabled={loadingScene}
              onClick={() => {
                setEntered(true);
                handleSelectHotspot('grand-hall');
              }}
            >
              <span>{loadingScene ? 'Loading Experience...' : 'Enter the Experience'}</span>
            </button>
          </div>
        </div>
      )}

      <div className="tour-topbar">
        <Link to="/" className="tour-pill">
          <ArrowLeft size={15} />
          <span>JAKS HALL</span>
        </Link>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="tour-pill">
            <VolumeX size={14} />
            <span>Sound Off</span>
          </div>
          <button
            type="button"
            className="tour-pill"
            onClick={() => {
              sceneRef.current?.resetToEntrance();
              setActiveHotspot(JAKS_HOTSPOTS[0]);
            }}
          >
            <RotateCcw size={14} />
            <span>Main Entrance</span>
          </button>
          <button type="button" className="tour-pill" onClick={handleFullscreen}>
            <Maximize2 size={14} />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>

      {entered && (
        <div className="tour-bottom-dock">
          <div>
            <div style={{ fontSize: 11, letterSpacing: '0.16em', color: 'var(--champagne)', textTransform: 'uppercase' }}>
              {activeHotspot.label}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
              {activeHotspot.subtitle}
            </div>
            <div className="hotspot-row">
              {JAKS_HOTSPOTS.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  className={'hotspot-btn ' + (activeHotspot.id === spot.id ? 'active' : '')}
                  onClick={() => handleSelectHotspot(spot.id)}
                >
                  {spot.label}
                </button>
              ))}
            </div>
          </div>

          <Link to={'/booking?space=' + activeHotspot.id} className="btn-luxury compact">
            <span>Book This Venue</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}
`);

write('src/pages/VenuePage.tsx', `
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Footer, Navbar } from '../components/Layout';
import { fetchSiteSettings, fetchVenueSpaces } from '../services/jaksApi';
import type { SiteSettings, VenueSpace } from '../types/jaks';

export function VenuePage() {
  const [spaces, setSpaces] = useState<VenueSpace[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetchVenueSpaces().then(setSpaces);
    fetchSiteSettings().then(setSettings);
  }, []);

  return (
    <>
      <Navbar />
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">02 · THE VENUE</span>
          <h1 className="section-heading">Architecture Built for Poise and Scale.</h1>
          <p className="section-copy">
            Verified capacities, seating configurations, and equipment details are managed directly by
            JAKS HALL leadership.
          </p>
          <div className="hero-actions">
            <Link to="/virtual-tour" className="btn-luxury">Explore 3D Virtual Tour</Link>
            <Link to="/booking" className="btn-luxury-outline">
              <span>Check Date Availability</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          <div className="three-col-grid">
            {spaces.map((space) => (
              <article key={space.id} className="luxury-panel">
                <span className="eyebrow">{space.subtitle}</span>
                <h3>{space.name}</h3>
                <p style={{ marginBottom: 16 }}>{space.description}</p>
                <div style={{ fontSize: 13, color: 'var(--ivory)', marginBottom: 10 }}>
                  <strong>Capacity:</strong>{' '}
                  {space.min_capacity && space.max_capacity
                    ? space.min_capacity + ' - ' + space.max_capacity + ' guests'
                    : 'Confirmed upon management verification'}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>
                  <strong>Seating:</strong> {space.seating_configurations.join(' · ')}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  <strong>Amenities:</strong> {space.amenities.join(' · ')}
                </div>
              </article>
            ))}
          </div>

          <div className="luxury-panel" style={{ marginTop: 36 }}>
            <span className="eyebrow">LOCATION & FLOOR PLAN</span>
            <h3>Venue Location</h3>
            <p>{settings?.address || 'Configured by management'}</p>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
`);

write('src/pages/ExperiencesPage.tsx', `
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Footer, Navbar } from '../components/Layout';

const CATEGORIES = [
  {
    code: 'WEDDING',
    title: 'Weddings',
    lead: 'Wedding receptions, ceremonies, and timeless family celebrations.',
    detail: 'Dedicated preparation suite, gold banquet layouts, and warm chandelier illumination.',
  },
  {
    code: 'CORPORATE',
    title: 'Corporate Events',
    lead: 'Conferences, executive summits, product launches, and gala dinners.',
    detail: 'Stage and podium configuration, acoustic clarity, and reception hospitality.',
  },
  {
    code: 'CELEBRATION',
    title: 'Celebrations',
    lead: 'Birthdays, graduations, anniversaries, and cherished milestones.',
    detail: 'Adaptable table styling and warm coffered lighting tailored to your guest count.',
  },
  {
    code: 'PRIVATE',
    title: 'Private Events',
    lead: 'Exclusive invitation-only gatherings hosted with quiet discretion.',
    detail: 'Private courtyard access, foyer reception, and attentive coordination.',
  },
];

export function ExperiencesPage() {
  return (
    <>
      <Navbar />
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">04 · EXPERIENCES</span>
          <h1 className="section-heading">Every Occasion, Thoughtfully Composed.</h1>
          <p className="section-copy">
            Select your gathering type to begin a tailored booking enquiry with our hospitality team.
          </p>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          <div className="two-col-editorial" style={{ gap: 28 }}>
            {CATEGORIES.map((cat) => (
              <article key={cat.code} className="luxury-panel">
                <span className="eyebrow">{cat.code}</span>
                <h3>{cat.title}</h3>
                <p style={{ marginBottom: 10, color: 'var(--ivory)' }}>{cat.lead}</p>
                <p style={{ marginBottom: 24 }}>{cat.detail}</p>
                <Link to={'/booking?type=' + cat.code} className="btn-luxury compact">
                  <span>Plan Your Event</span>
                  <ArrowUpRight size={14} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
`);

write('src/pages/GalleryPage.tsx', `
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Footer, Navbar } from '../components/Layout';
import { fetchGallery } from '../services/jaksApi';
import type { EventCategory, GalleryItem } from '../types/jaks';

type Filter = 'ALL' | EventCategory | 'ARCHITECTURE';

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    fetchGallery().then(setItems);
  }, []);

  const filtered = filter === 'ALL' ? items : items.filter((i) => i.category === filter);

  return (
    <>
      <Navbar />
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">05 · GALLERY</span>
          <h1 className="section-heading">Inside JAKS HALL</h1>
          <p className="section-copy">
            Curated photography and video of genuine JAKS HALL setups uploaded by management.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {(['ALL', 'ARCHITECTURE', 'WEDDING', 'CORPORATE', 'CELEBRATION', 'PRIVATE'] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                className={'chip-filter ' + (filter === f ? 'active' : '')}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          <div className="gallery-preview-grid" style={{ marginTop: 0 }}>
            {filtered.map((item) => (
              <div
                key={item.id}
                className="architectural-frame"
                style={{ cursor: 'pointer', aspectRatio: '4 / 3' }}
                onClick={() => setActiveItem(item)}
              >
                <span>{item.category} · {item.media_type}</span>
                <p style={{ fontSize: 22 }}>{item.title}</p>
                <small style={{ color: 'var(--muted)', marginTop: 6 }}>{item.caption}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {activeItem && (
        <div className="tour-intro-overlay" onClick={() => setActiveItem(null)}>
          <div className="luxury-panel" style={{ maxWidth: 640, width: '90vw', textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span className="eyebrow" style={{ marginBottom: 0 }}>{activeItem.category}</span>
              <button type="button" className="tour-pill" onClick={() => setActiveItem(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="architectural-frame" style={{ marginBottom: 16 }}>
              <span>{activeItem.is_verified_venue_photo ? 'Verified Venue Photo' : 'Awaiting Management Upload'}</span>
              <p>{activeItem.title}</p>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>{activeItem.caption}</p>
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}
`);

write('src/pages/PackagesPage.tsx', `
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Footer, Navbar } from '../components/Layout';
import { fetchPackages } from '../services/jaksApi';
import type { EventCategory, EventPackage } from '../types/jaks';

export function PackagesPage() {
  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [eventType, setEventType] = useState<EventCategory>('WEDDING');
  const [guests, setGuests] = useState(200);
  const [selectedPkgId, setSelectedPkgId] = useState<number>(1);
  const [preferredDate, setPreferredDate] = useState('');
  const [extraLighting, setExtraLighting] = useState(false);

  useEffect(() => {
    fetchPackages().then((list) => {
      setPackages(list);
      if (list[0]) setSelectedPkgId(list[0].id);
    });
  }, []);

  const chosenPkg = packages.find((p) => p.id === selectedPkgId);
  const hasConfiguredPricing = Boolean(chosenPkg?.base_price_tzs || chosenPkg?.per_guest_tzs);
  const estimateTzs = hasConfiguredPricing
    ? (chosenPkg?.base_price_tzs || 0) + (chosenPkg?.per_guest_tzs || 0) * guests + (extraLighting ? 500000 : 0)
    : null;

  return (
    <>
      <Navbar />
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">06 · PACKAGES & QUOTATION</span>
          <h1 className="section-heading">Tailored Arrangements</h1>
          <p className="section-copy">
            Illustrative package structure pending management-configured pricing. Official quotations
            are confirmed directly by JAKS HALL management.
          </p>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          <div className="three-col-grid">
            {packages.map((pkg) => (
              <article key={pkg.id} className="luxury-panel">
                <span className="eyebrow">{pkg.code}</span>
                <h3>{pkg.name}</h3>
                <p style={{ marginBottom: 16 }}>{pkg.tagline}</p>
                <div style={{ fontSize: 15, color: 'var(--champagne)', marginBottom: 16, fontWeight: 600 }}>
                  {pkg.base_price_tzs
                    ? 'From ' + pkg.base_price_tzs.toLocaleString() + ' TZS'
                    : 'Price provided by management'}
                </div>
                <ul style={{ paddingLeft: 18, color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>
                  {pkg.inclusions.map((inc) => (
                    <li key={inc} style={{ marginBottom: 6 }}>{inc}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="btn-luxury-outline compact"
                  onClick={() => setSelectedPkgId(pkg.id)}
                >
                  Select for Estimate
                </button>
              </article>
            ))}
          </div>

          <div className="luxury-panel" style={{ marginTop: 48 }}>
            <span className="eyebrow">QUOTATION CALCULATOR (ESTIMATE ONLY)</span>
            <h2 className="section-heading" style={{ fontSize: 34 }}>Estimate Your Event</h2>
            <div className="two-col-editorial" style={{ marginTop: 24 }}>
              <div>
                <div className="field-group">
                  <label>Event Type</label>
                  <select className="field-select" value={eventType} onChange={(e) => setEventType(e.target.value as EventCategory)}>
                    <option value="WEDDING">Wedding</option>
                    <option value="CORPORATE">Corporate Event</option>
                    <option value="CELEBRATION">Celebration</option>
                    <option value="PRIVATE">Private Event</option>
                  </select>
                </div>

                <div className="field-group">
                  <label>Estimated Guest Count</label>
                  <input type="number" min={10} className="field-input" value={guests} onChange={(e) => setGuests(Number(e.target.value) || 0)} />
                </div>

                <div className="field-group">
                  <label>Package</label>
                  <select className="field-select" value={selectedPkgId} onChange={(e) => setSelectedPkgId(Number(e.target.value))}>
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label>Preferred Date</label>
                  <input type="date" className="field-input" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--muted)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={extraLighting} onChange={(e) => setExtraLighting(e.target.checked)} />
                  <span>Include custom architectural lighting request</span>
                </label>
              </div>

              <div className="architectural-frame" style={{ justifyContent: 'space-between' }}>
                <div>
                  <span>INDICATIVE ESTIMATE — NOT A CONFIRMED PRICE</span>
                  <p style={{ marginTop: 12 }}>
                    {estimateTzs !== null
                      ? estimateTzs.toLocaleString() + ' TZS (Estimate)'
                      : 'Custom Quotation Upon Enquiry'}
                  </p>
                  <small style={{ display: 'block', color: 'var(--muted)', marginTop: 12 }}>
                    {chosenPkg?.name} · {guests} guests · {eventType}
                    {!hasConfiguredPricing && ' — Management sets base rates in /admin.'}
                  </small>
                </div>

                <Link
                  to={'/booking?type=' + eventType + '&guests=' + guests + '&pkg=' + selectedPkgId + (preferredDate ? '&date=' + preferredDate : '')}
                  className="btn-luxury"
                  style={{ marginTop: 24 }}
                >
                  <span>Proceed to Booking Enquiry</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
`);

write('src/pages/BookingPage.tsx', `
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Footer, Navbar } from '../components/Layout';
import {
  fetchBookings,
  fetchPackages,
  fetchSiteSettings,
  fetchVenueSpaces,
  submitBookingEnquiry,
} from '../services/jaksApi';
import type { BookingRecord, EventCategory, EventPackage, SiteSettings, VenueSpace } from '../types/jaks';

export function BookingPage() {
  const [params] = useSearchParams();
  const [spaces, setSpaces] = useState<VenueSpace[]>([]);
  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [existingBookings, setExistingBookings] = useState<BookingRecord[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const [eventType, setEventType] = useState<EventCategory>((params.get('type') as EventCategory) || 'WEDDING');
  const [spaceSlug, setSpaceSlug] = useState(params.get('space') || 'grand-hall');
  const [eventDate, setEventDate] = useState(params.get('date') || '');
  const [guestCount, setGuestCount] = useState(Number(params.get('guests')) || 150);
  const [packageId, setPackageId] = useState<number>(Number(params.get('pkg')) || 1);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<BookingRecord | null>(null);

  useEffect(() => {
    fetchVenueSpaces().then(setSpaces);
    fetchPackages().then(setPackages);
    fetchBookings().then(setExistingBookings);
    fetchSiteSettings().then(setSettings);
  }, []);

  const upcomingDays = Array.from({ length: 21 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx + 1);
    return d.toISOString().slice(0, 10);
  });

  function getDateState(isoDate: string): 'open' | 'pending' | 'confirmed' {
    const matches = existingBookings.filter((b) => b.event_date === isoDate && b.venue_space_slug === spaceSlug);
    if (matches.some((m) => m.status === 'CONFIRMED')) return 'confirmed';
    if (matches.some((m) => m.status === 'PENDING' || m.status === 'APPROVED')) return 'pending';
    return 'open';
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!eventDate) {
      setError('Please select a preferred date.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await submitBookingEnquiry({
        venue_space_slug: spaceSlug,
        event_type: eventType,
        event_date: eventDate,
        guest_count: guestCount,
        package_id: packageId,
        customer_name: customerName,
        phone,
        email,
        special_requests: specialRequests,
      });
      setReceipt(created);
      fetchBookings().then(setExistingBookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">07 · RESERVATIONS</span>
          <h1 className="section-heading">Reserve Your Date</h1>
          <p className="section-copy">
            Submit an event enquiry for management review. Dates are only locked once officially
            approved and confirmed by JAKS HALL.
          </p>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container two-col-editorial">
          {receipt ? (
            <div className="luxury-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <CheckCircle2 size={22} color="#10b981" />
                <span className="eyebrow" style={{ marginBottom: 0 }}>ENQUIRY RECEIVED · PENDING REVIEW</span>
              </div>
              <h3>Reference: {receipt.reference_number}</h3>
              <p style={{ margin: '12px 0 20px' }}>
                Thank you, {receipt.customer_name}. Your request for <strong>{receipt.event_date}</strong> has
                been logged for management approval (status: <strong>{receipt.status}</strong>).
              </p>
              {settings && (
                <a
                  className="btn-luxury"
                  target="_blank"
                  rel="noreferrer"
                  href={
                    'https://wa.me/' +
                    settings.whatsapp +
                    '?text=' +
                    encodeURIComponent('Hello JAKS HALL, my enquiry reference is ' + receipt.reference_number + ' for ' + receipt.event_date)
                  }
                >
                  Confirm Follow-Up on WhatsApp
                </a>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="luxury-panel">
              <div className="field-group">
                <label>1. Event Type</label>
                <select className="field-select" value={eventType} onChange={(e) => setEventType(e.target.value as EventCategory)}>
                  <option value="WEDDING">Wedding</option>
                  <option value="CORPORATE">Corporate Event</option>
                  <option value="CELEBRATION">Celebration</option>
                  <option value="PRIVATE">Private Event</option>
                </select>
              </div>

              <div className="field-group">
                <label>2. Venue Space</label>
                <select className="field-select" value={spaceSlug} onChange={(e) => setSpaceSlug(e.target.value)}>
                  {spaces.map((s) => (
                    <option key={s.slug} value={s.slug}>{s.name}</option>
                  ))}
                  <option value="exterior">Full Property & Courtyard</option>
                  <option value="stage">Stage & Main Hall</option>
                  <option value="seating">Banquet Seating Arrangement</option>
                </select>
              </div>

              <div className="field-group">
                <label>3. Preferred Date</label>
                <input type="date" required className="field-input" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
              </div>

              <div className="field-group">
                <label>4. Estimated Guest Count</label>
                <input type="number" min={10} required className="field-input" value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value) || 0)} />
              </div>

              <div className="field-group">
                <label>5. Package Preference</label>
                <select className="field-select" value={packageId} onChange={(e) => setPackageId(Number(e.target.value))}>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label>6. Full Name</label>
                <input type="text" required className="field-input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your name" />
              </div>

              <div className="field-group">
                <label>Telephone / WhatsApp</label>
                <input type="tel" required className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+255 7xx xxx xxx" />
              </div>

              <div className="field-group">
                <label>Email</label>
                <input type="email" required className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>

              <div className="field-group">
                <label>Special Requests</label>
                <textarea rows={3} className="field-textarea" value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} placeholder="Seating, staging, or schedule notes..." />
              </div>

              {error && <p style={{ color: '#fca5a5', fontSize: 13, marginBottom: 14 }}>{error}</p>}

              <button type="submit" className="btn-luxury" disabled={submitting}>
                {submitting ? 'Submitting Enquiry...' : 'Submit Booking Enquiry'}
              </button>
            </form>
          )}

          <div className="luxury-panel">
            <span className="eyebrow">AVAILABILITY CALENDAR (NEXT 21 DAYS)</span>
            <h3>Tap an Open Date</h3>
            <p style={{ marginBottom: 12 }}>
              Strikethrough = Confirmed unavailable · Gold border = Pending enquiry
            </p>
            <div className="calendar-grid">
              {upcomingDays.map((day) => {
                const st = getDateState(day);
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={st === 'confirmed'}
                    className={'cal-day ' + st + (eventDate === day ? ' selected' : '')}
                    onClick={() => setEventDate(day)}
                  >
                    {day.slice(5)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
`);

write('src/pages/ContactPage.tsx', `
import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Footer, Navbar } from '../components/Layout';
import { fetchSiteSettings, submitGeneralEnquiry } from '../services/jaksApi';
import type { SiteSettings } from '../types/jaks';

export function ContactPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sentRef, setSentRef] = useState('');

  useEffect(() => {
    fetchSiteSettings().then(setSettings);
  }, []);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const res = await submitGeneralEnquiry({
      customer_name: name,
      phone,
      email,
      subject: 'General Venue Enquiry',
      message,
      source: 'WEBSITE',
    });
    setSentRef(res.reference_number);
    setMessage('');
  }

  return (
    <>
      <Navbar />
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">08 · CONTACT</span>
          <h1 className="section-heading">Concierge & Directions</h1>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container two-col-editorial">
          <div className="luxury-panel">
            <span className="eyebrow">HOSPITALITY DESK</span>
            <h3>JAKS HALL MBEZI</h3>
            {settings && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 18, fontSize: 14, color: 'var(--muted)' }}>
                <div style={{ display: 'flex', gap: 10 }}><MapPin size={16} color="#c6a66b" /><span>{settings.address}</span></div>
                <div style={{ display: 'flex', gap: 10 }}><Phone size={16} color="#c6a66b" /><span>{settings.phone}</span></div>
                <div style={{ display: 'flex', gap: 10 }}><Mail size={16} color="#c6a66b" /><span>{settings.email}</span></div>
                <div style={{ display: 'flex', gap: 10 }}><Clock size={16} color="#c6a66b" /><span>{settings.hours}</span></div>
                <div className="hero-actions" style={{ marginTop: 12 }}>
                  <a href={settings.maps_url} target="_blank" rel="noreferrer" className="btn-luxury compact">
                    Get Directions
                  </a>
                  <a href={'https://wa.me/' + settings.whatsapp} target="_blank" rel="noreferrer" className="btn-luxury-outline compact">
                    <MessageCircle size={14} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="luxury-panel">
            <span className="eyebrow">SEND A MESSAGE</span>
            <h3>Direct Enquiry</h3>
            <div className="field-group" style={{ marginTop: 14 }}>
              <label>Full Name</label>
              <input type="text" required className="field-input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field-group">
              <label>Phone</label>
              <input type="tel" required className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="field-group">
              <label>Email</label>
              <input type="email" required className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field-group">
              <label>Message</label>
              <textarea rows={3} required className="field-textarea" value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            {sentRef && <p style={{ color: '#6ee7b7', fontSize: 13, marginBottom: 12 }}>Received! Reference: {sentRef}</p>}
            <button type="submit" className="btn-luxury">Send Enquiry</button>
          </form>
        </div>
      </section>
      <Footer />
    </>
  );
}
`);

write('src/pages/AdminDashboardPage.tsx', `
import { useEffect, useState } from 'react';
import { Footer, Navbar } from '../components/Layout';
import {
  fetchBookings,
  fetchEnquiries,
  fetchPackages,
  fetchSiteSettings,
  savePackages,
  saveSiteSettings,
  updateBookingStatus,
} from '../services/jaksApi';
import type { BookingRecord, BookingStatus, EnquiryRecord, EventPackage, SiteSettings } from '../types/jaks';

export function AdminDashboardPage() {
  const [authed, setAuthed] = useState(() => localStorage.getItem('jaks_admin_authed') === 'true');
  const [passcode, setPasscode] = useState('');
  const [tab, setTab] = useState<'OVERVIEW' | 'BOOKINGS' | 'ENQUIRIES' | 'PACKAGES' | 'SETTINGS'>('OVERVIEW');

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [notice, setNotice] = useState('');

  async function loadAll() {
    setBookings(await fetchBookings());
    setEnquiries(await fetchEnquiries());
    setPackages(await fetchPackages());
    setSettings(await fetchSiteSettings());
  }

  useEffect(() => {
    if (authed) loadAll();
  }, [authed]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (passcode === 'jaks2026') {
      localStorage.setItem('jaks_admin_authed', 'true');
      setAuthed(true);
    } else {
      setNotice('Demo admin passcode is: jaks2026');
    }
  }

  async function changeStatus(id: number, status: BookingStatus) {
    setNotice('');
    try {
      await updateBookingStatus(id, status);
      await loadAll();
      setNotice('Booking updated to ' + status);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Update failed');
    }
  }

  if (!authed) {
    return (
      <>
        <Navbar />
        <main className="container" style={{ padding: '160px 0 120px', maxWidth: 460 }}>
          <form onSubmit={handleLogin} className="luxury-panel">
            <span className="eyebrow">PRIVATE MANAGEMENT PORTAL</span>
            <h1 className="section-heading" style={{ fontSize: 34 }}>Admin Sign In</h1>
            <div className="field-group">
              <label>Passcode (Demo: jaks2026)</label>
              <input type="password" className="field-input" value={passcode} onChange={(e) => setPasscode(e.target.value)} />
            </div>
            {notice && <p style={{ color: '#fca5a5', fontSize: 13, marginBottom: 12 }}>{notice}</p>}
            <button type="submit" className="btn-luxury">Enter Dashboard</button>
          </form>
        </main>
        <Footer />
      </>
    );
  }

  const confirmedCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;

  return (
    <>
      <Navbar />
      <section className="page-hero">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="eyebrow">PRIVATE DASHBOARD · /ADMIN</span>
            <h1 className="section-heading">JAKS HALL Management</h1>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {(['OVERVIEW', 'BOOKINGS', 'ENQUIRIES', 'PACKAGES', 'SETTINGS'] as const).map((t) => (
              <button key={t} type="button" className={'chip-filter ' + (tab === t ? 'active' : '')} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          {notice && <div className="luxury-panel" style={{ marginBottom: 24, borderColor: 'var(--champagne)' }}>{notice}</div>}

          {tab === 'OVERVIEW' && (
            <div className="four-col-grid" style={{ marginTop: 0 }}>
              <div className="luxury-panel"><span className="eyebrow">TOTAL BOOKINGS</span><h3>{bookings.length}</h3></div>
              <div className="luxury-panel"><span className="eyebrow">PENDING APPROVAL</span><h3>{pendingCount}</h3></div>
              <div className="luxury-panel"><span className="eyebrow">CONFIRMED EVENTS</span><h3>{confirmedCount}</h3></div>
              <div className="luxury-panel"><span className="eyebrow">GENERAL ENQUIRIES</span><h3>{enquiries.length}</h3></div>
            </div>
          )}

          {tab === 'BOOKINGS' && (
            <div className="luxury-panel" style={{ overflowX: 'auto' }}>
              <h3>Reservations Workflow</h3>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Client</th>
                    <th>Date</th>
                    <th>Guests</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td>{b.reference_number}</td>
                      <td>{b.customer_name}<br /><small>{b.phone}</small></td>
                      <td>{b.event_date}</td>
                      <td>{b.guest_count}</td>
                      <td><span className={'status-badge ' + b.status}>{b.status}</span></td>
                      <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button type="button" className="chip-filter" onClick={() => changeStatus(b.id, 'APPROVED')}>Approve</button>
                        <button type="button" className="chip-filter" onClick={() => changeStatus(b.id, 'CONFIRMED')}>Confirm</button>
                        <button type="button" className="chip-filter" onClick={() => changeStatus(b.id, 'REJECTED')}>Reject</button>
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr><td colSpan={6}>No booking enquiries yet. Submit one on /booking to test!</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'ENQUIRIES' && (
            <div className="luxury-panel">
              <h3>Customer Enquiries</h3>
              {enquiries.length === 0 ? <p>No messages yet.</p> : enquiries.map((eq) => (
                <div key={eq.id} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                  <strong>{eq.reference_number} · {eq.customer_name}</strong> ({eq.phone})
                  <p>{eq.message}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'PACKAGES' && (
            <div className="three-col-grid" style={{ marginTop: 0 }}>
              {packages.map((pkg, idx) => (
                <div key={pkg.id} className="luxury-panel">
                  <h3>{pkg.name}</h3>
                  <div className="field-group">
                    <label>Base Price (TZS)</label>
                    <input
                      type="number"
                      className="field-input"
                      value={pkg.base_price_tzs ?? ''}
                      onChange={(e) => {
                        const copy = [...packages];
                        copy[idx] = { ...pkg, base_price_tzs: e.target.value ? Number(e.target.value) : null };
                        setPackages(copy);
                      }}
                    />
                  </div>
                  <div className="field-group">
                    <label>Per Guest (TZS)</label>
                    <input
                      type="number"
                      className="field-input"
                      value={pkg.per_guest_tzs ?? ''}
                      onChange={(e) => {
                        const copy = [...packages];
                        copy[idx] = { ...pkg, per_guest_tzs: e.target.value ? Number(e.target.value) : null };
                        setPackages(copy);
                      }}
                    />
                  </div>
                  <button type="button" className="btn-luxury compact" onClick={() => savePackages(packages).then(() => setNotice('Packages saved!'))}>
                    Save Packages
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'SETTINGS' && settings && (
            <div className="luxury-panel" style={{ maxWidth: 560 }}>
              <h3>Venue Contact Settings</h3>
              <div className="field-group" style={{ marginTop: 14 }}>
                <label>Address</label>
                <input className="field-input" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
              </div>
              <div className="field-group">
                <label>WhatsApp (digits only)</label>
                <input className="field-input" value={settings.whatsapp} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} />
              </div>
              <div className="field-group">
                <label>Email</label>
                <input className="field-input" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
              </div>
              <button type="button" className="btn-luxury" onClick={() => saveSiteSettings(settings).then(() => setNotice('Settings updated!'))}>
                Save Settings
              </button>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
}
`);

write('src/App.tsx', `
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { VenuePage } from './pages/VenuePage';
import { VirtualTourPage } from './pages/VirtualTourPage';
import { ExperiencesPage } from './pages/ExperiencesPage';
import { GalleryPage } from './pages/GalleryPage';
import { PackagesPage } from './pages/PackagesPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/venue" element={<VenuePage />} />
        <Route path="/virtual-tour" element={<VirtualTourPage />} />
        <Route path="/experiences" element={<ExperiencesPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}
`);

console.log('✅ ALL JAKS HALL MBEZI FILES SAVED!');