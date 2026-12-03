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
            Curated photography of JAKS HALL Mbezi spaces and event setups.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {(['ALL', 'ARCHITECTURE', 'WEDDING', 'CORPORATE', 'CELEBRATION', 'PRIVATE'] as Filter[]).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  className={`chip-filter ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="container">
          <div className="gallery-preview-grid" style={{ marginTop: 0 }}>
            {filtered.map((item) => (
              <div
                key={item.id}
                className="photo-card"
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveItem(item)}
              >
                {item.image_url && <img src={item.image_url} alt={item.title} loading="lazy" />}
                <div className="photo-card-overlay">
                  <span>{item.category}</span>
                  <p style={{ fontSize: 22 }}>{item.title}</p>
                  <small>{item.caption}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {activeItem && (
        <div className="tour-intro-overlay" onClick={() => setActiveItem(null)}>
          <div
            className="luxury-panel"
            style={{ maxWidth: 820, width: '92vw', textAlign: 'left' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                {activeItem.category}
              </span>
              <button type="button" className="tour-pill" onClick={() => setActiveItem(null)}>
                <X size={16} />
              </button>
            </div>

            {activeItem.image_url && (
              <img
                src={activeItem.image_url}
                alt={activeItem.title}
                className="lightbox-img"
              />
            )}

            <h3>{activeItem.title}</h3>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>{activeItem.caption}</p>
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}