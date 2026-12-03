import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Maximize2, RotateCcw, VolumeX } from 'lucide-react';
import { JAKS_HOTSPOTS, JaksHallScene, type HotspotInfo } from '../engine3d/JaksHallScene';
import type { TourHotspotId } from '../types/jaks';

export function VirtualTourPage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<JaksHallScene | null>(null);

  const [entered, setEntered] = useState(false);
  const [loadingScene, setLoadingScene] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState<HotspotInfo>(JAKS_HOTSPOTS[0]);

  useEffect(() => {
    if (!hostRef.current) return;
    const hall = new JaksHallScene(hostRef.current, () => setLoadingScene(false));
    sceneRef.current = hall;
    return () => {
      hall.dispose();
      sceneRef.current = null;
    };
  }, []);

  function handleSelectHotspot(id: TourHotspotId) {
    if (!sceneRef.current) return;
    const next = sceneRef.current.focusHotspot(id);
    setActiveHotspot(next);
  }

  function handleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  return (
    <div className="tour-shell">
      <div className="tour-canvas" ref={hostRef} />

      {!entered && (
        <div className="tour-intro-overlay">
          <div>
            <span className="eyebrow">JAKS HALL · VIRTUAL TOUR</span>
            <h1 className="section-heading" style={{ marginBottom: 12 }}>
              An Experience Beyond Expectations.
            </h1>
            <p style={{ color: 'var(--muted)', maxWidth: 460, margin: '0 auto 28px', fontSize: 15 }}>
              {loadingScene
                ? 'Preparing 3D architectural environment...'
                : 'Drag to look around, tap any hotspot, and preview banquet seating.'}
            </p>
            <button type="button" className="btn-luxury" disabled={loadingScene} onClick={() => setEntered(true)}>
              <span>{loadingScene ? 'Loading Experience...' : 'Enter the Experience'}</span>
            </button>
          </div>
        </div>
      )}

      <div className="tour-topbar">
        <Link to="/" className="tour-pill">
          <ArrowLeft size={15} />
          <span>JAKS HALL</span>
        </Link>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="tour-pill">
            <VolumeX size={14} />
            <span>Sound Off</span>
          </div>
          <button
            type="button"
            className="tour-pill"
            onClick={() => {
              sceneRef.current?.resetToEntrance();
              setActiveHotspot(JAKS_HOTSPOTS[0]);
            }}
          >
            <RotateCcw size={14} />
            <span>Main Entrance / Reset</span>
          </button>
          <button type="button" className="tour-pill" onClick={handleFullscreen}>
            <Maximize2 size={14} />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>

      {entered && (
        <div className="tour-bottom-dock">
          <div>
            <div style={{ fontSize: 11, letterSpacing: '0.16em', color: 'var(--champagne)', textTransform: 'uppercase' }}>
              {activeHotspot.label}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
              {activeHotspot.subtitle}
            </div>
            <div className="hotspot-row">
              {JAKS_HOTSPOTS.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  className={'hotspot-btn ' + (activeHotspot.id === spot.id ? 'active' : '')}
                  onClick={() => handleSelectHotspot(spot.id)}
                >
                  {spot.label}
                </button>
              ))}
            </div>
          </div>

          <Link to={'/booking?space=' + activeHotspot.id} className="btn-luxury compact">
            <span>Book This Venue</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}
