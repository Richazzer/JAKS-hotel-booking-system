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
            <h3>JAKS HALL</h3>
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
