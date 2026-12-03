import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Footer, Navbar } from '../components/Layout';

const CATEGORIES = [
  {
    code: 'WEDDING',
    title: 'Weddings',
    lead: 'Wedding receptions, ceremonies, and timeless family celebrations.',
    detail: 'Dedicated bridal preparation suite, flexible banquet layouts, and warm ceremonial lighting.',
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
    detail: 'Adaptable table styling and ambient illumination tailored to your guest count.',
  },
  {
    code: 'PRIVATE',
    title: 'Private Events',
    lead: 'Exclusive invitation-only gatherings hosted with quiet discretion.',
    detail: 'Controlled arrival access, private lounge reception, and attentive coordination.',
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
