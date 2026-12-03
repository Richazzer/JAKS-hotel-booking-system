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
    subtitle: 'Architectural Main Sanctuary',
    description:
      'Designed with soaring proportions, warm ambient lighting, and unobstructed sightlines for grand weddings and gala dinners.',
    min_capacity: null,
    max_capacity: null,
    amenities: ['Climate Control (AC)', 'Dedicated VIP / Bridal Suite', 'Private Parking', '24/7 Security'],
    seating_configurations: ['Banquet Rounds', 'Royal Long Tables', 'Theatre Style', 'Cocktail Reception'],
    is_active: true,
  },
  {
    id: 2,
    slug: 'reception',
    name: 'The Reception Experience',
    subtitle: 'Arrival Foyer & Pre-Function Lounge',
    description:
      'An understated arrival space where guests gather in comfort before entering the main celebration.',
    min_capacity: null,
    max_capacity: null,
    amenities: ['Concierge Welcome Desk', 'Lounge Seating', 'Ambient Audio'],
    seating_configurations: ['Cocktail Lounge', 'Welcome Gallery'],
    is_active: true,
  },
  {
    id: 3,
    slug: 'conference',
    name: 'The Conference Experience',
    subtitle: 'Executive Summits & Corporate Gatherings',
    description:
      'Quietly refined acoustics and flexible staging tailored for leadership summits, launches, and formal dinners.',
    min_capacity: null,
    max_capacity: null,
    amenities: ['Stage & Podium Setup', 'High-Speed Connectivity', 'Acoustic Treatment'],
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
      'Exclusive hall access for approved event hours',
      'Standard climate control & ambient lighting',
      'On-site security & parking coordination',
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
      'Full Grand Hall & Reception Lounge access',
      'Custom banquet seating arrangement',
      'Dedicated VIP preparation suite',
      'Enhanced stage & lighting cues',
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
      'Full-property exclusivity across all spaces',
      'Bespoke hospitality & concierge coordination',
      'Extended setup & rehearsal window',
      'Management-approved premium add-ons',
    ],
    is_illustrative: true,
  },
];

const DEFAULT_SETTINGS: SiteSettings = {
  brand_name: 'JAKS HALL',
  address: 'Address configured by JAKS HALL Management',
  phone: '+255 700 000 000',
  whatsapp: '255700000000',
  email: 'concierge@jakshall.example',
  hours: 'Mon - Sun · 09:00 - 20:00 EAT',
  maps_url: 'https://maps.google.com',
};

const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 1,
    title: 'Grand Hall Perspective',
    category: 'ARCHITECTURE',
    caption: 'Awaiting official JAKS HALL architectural photography.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 2,
    title: 'Evening Banquet Setting',
    category: 'WEDDING',
    caption: 'Upload verified wedding setup photos from /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 3,
    title: 'Reception Arrival Lounge',
    category: 'PRIVATE',
    caption: 'Upload verified reception photography from /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 4,
    title: 'Corporate Gala Configuration',
    category: 'CORPORATE',
    caption: 'Upload verified corporate conference photos from /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 5,
    title: 'Milestone Celebrations',
    category: 'CELEBRATION',
    caption: 'Upload verified celebration photography from /admin.',
    media_type: 'PHOTO',
    image_url: null,
    is_verified_venue_photo: false,
  },
  {
    id: 6,
    title: 'Main Stage & Chandelier Glow',
    category: 'ARCHITECTURE',
    caption: 'Upload verified stage lighting photography from /admin.',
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
