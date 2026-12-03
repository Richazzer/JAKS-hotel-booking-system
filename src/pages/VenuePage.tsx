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
