export type BookingStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type EventCategory = 'WEDDING' | 'CORPORATE' | 'CELEBRATION' | 'PRIVATE';

export type TourHotspotId =
  | 'grand-hall'
  | 'reception'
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
