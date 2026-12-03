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

  // Build next 21 days quick availability calendar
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
