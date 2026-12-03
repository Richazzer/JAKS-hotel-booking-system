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
