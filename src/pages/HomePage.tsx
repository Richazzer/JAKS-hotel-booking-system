import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass } from 'lucide-react';
import { Navbar, Footer } from '../components/Layout';

const EXPERIENCES = [
  { title: 'Weddings', copy: 'Celebrate your most important day.' },
  { title: 'Corporate Events', copy: 'Host meaningful gatherings.' },
  { title: 'Celebrations', copy: 'Make every milestone memorable.' },
  { title: 'Private Events', copy: 'Create extraordinary occasions.' },
];

const GALLERY_SLOTS = [
  'The Grand Hall Perspective',
  'Evening Banquet Illumination',
  'Pre-Function Arrival Lounge',
  'Executive Summit Staging',
  'Ceremonial Floral Framing',
  'Chandelier Canopy Detail',
];

export function HomePage() {
  return (
    <>
      <Navbar />

      <section className="hero-luxury">
        <div className="container hero-inner">
          <span className="eyebrow">THE ART OF CELEBRATION</span>
          <h1>Where Extraordinary Moments Find Their Place.</h1>
          <p className="hero-lead">
            Discover a destination designed for unforgettable celebrations, elegant gatherings and
            exceptional experiences.
          </p>
          <div className="hero-actions">
            <Link to="/venue" className="btn-luxury">
              <span>Explore the Venue</span>
              <ArrowUpRight size={15} />
            </Link>
            <Link to="/experiences" className="btn-luxury-outline">
              <span>Discover Our Experiences</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container two-col-editorial">
          <div className="architectural-frame">
            <span>JAKS HALL · OFFICIAL PHOTOGRAPHY SLOT</span>
            <p>Made for remarkable moments.</p>
          </div>
          <div>
            <span className="eyebrow">BEYOND THE ORDINARY</span>
            <h2 className="section-heading">An Experience Worth Remembering.</h2>
            <p className="section-copy">
              One destination. Every occasion. Every architectural proportion inside JAKS HALL is
              composed to elevate the atmosphere of your gathering without distraction.
            </p>
            <Link to="/venue" className="btn-luxury-outline">
              <span>View Venue Specifications</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          <span className="eyebrow">THE SPACES</span>
          <h2 className="section-heading">Discover the Venue</h2>
          <div className="three-col-grid">
            <div className="luxury-panel">
              <h3>The Grand Hall</h3>
              <p>An expansive sanctuary tailored for signature receptions, banquets, and ceremonies.</p>
            </div>
            <div className="luxury-panel">
              <h3>The Reception Experience</h3>
              <p>A serene pre-function lounge designed for poised guest arrivals and hospitality.</p>
            </div>
            <div className="luxury-panel">
              <h3>The Conference Experience</h3>
              <p>Acoustic precision and refined staging for executive summits and corporate evenings.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          <span className="eyebrow">CURATED OCCASIONS</span>
          <h2 className="section-heading">Every Moment, Elevated.</h2>
          <div className="four-col-grid">
            {EXPERIENCES.map((exp) => (
              <Link key={exp.title} to="/experiences" className="luxury-panel">
                <h3>{exp.title}</h3>
                <p>{exp.copy}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container two-col-editorial">
          <div>
            <span className="eyebrow">INTERACTIVE 3D WALKTHROUGH</span>
            <h2 className="section-heading">Step Inside Before You Arrive.</h2>
            <p className="section-copy">
              Explore the Grand Hall, Reception, Stage, and banquet seating angles in our fluid 3D
              architectural tour.
            </p>
            <Link to="/virtual-tour" className="btn-luxury">
              <Compass size={16} />
              <span>Explore in 3D</span>
            </Link>
          </div>
          <div className="architectural-frame">
            <span>3D VIRTUAL EXPERIENCE</span>
            <p>Drag, inspect seating, and preview sightlines live.</p>
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          <span className="eyebrow">VISUAL ARCHIVE</span>
          <h2 className="section-heading">Curated Moments</h2>
          <div className="gallery-preview-grid">
            {GALLERY_SLOTS.map((label) => (
              <div key={label} className="architectural-frame" style={{ aspectRatio: '16 / 10' }}>
                <span>Verified Venue Media</span>
                <p style={{ fontSize: 20 }}>{label}</p>
              </div>
            ))}
          </div>
          <Link to="/gallery" className="btn-luxury-outline">
            <span>Explore Full Gallery</span>
          </Link>
        </div>
      </section>

      <section className="cta-band">
        <div className="container">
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
