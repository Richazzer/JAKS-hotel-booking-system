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
