import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Search, X, Shield, Umbrella, Clock, UserCheck, Train,
  Lightbulb, Star, MapPin, Bike, ChevronDown,
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet default icon paths (prevents 404 for marker images)
// Leaflet's CSS references images via relative URLs that break in bundled apps
// These images are copied to public/ and served from root
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/marker-icon.png',
  iconUrl: '/marker-icon.png',
  shadowUrl: '/marker-shadow.png',
});

import {
  PARKING_SPOTS,
  FEATURE_LABELS,
} from './data/parkingSpots';
import type { ParkingSpot, Feature } from './data/parkingSpots';
import { getAllStats } from './data/stats';

const FEATURE_LIST: Feature[] = ['covered', 'cctv', '24hours', 'guard', 'transit', 'lit'];
const FILTER_PILLS = ['All', 'Free', 'Covered', '24 Hours', 'Near Transit', 'Shaded'] as const;
type FilterPill = typeof FILTER_PILLS[number];

// ─── Feature Icon ───
function FeatureIcon({ feature, className = '' }: { feature: Feature; className?: string }) {
  const props = { size: 13, className };
  switch (feature) {
    case 'covered': return <Umbrella {...props} />;
    case 'cctv': return <Shield {...props} />;
    case '24hours': return <Clock {...props} />;
    case 'guard': return <UserCheck {...props} />;
    case 'transit': return <Train {...props} />;
    case 'lit': return <Lightbulb {...props} />;
  }
}

// ─── Navbar ───
function Navbar() {
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between border-b"
      style={{
        height: '3rem',
        padding: '0 clamp(1rem, 4vw, 3rem)',
        background: 'rgba(15, 15, 15, 0.9)',
        backdropFilter: 'blur(10px)',
        borderColor: 'rgba(255,255,255,0.08)',
      }}
    >
      <div className="flex items-center gap-2">
        <Bike size={20} className="text-[#d4a853]" />
        <span className="font-heading text-[#f5f2ed] font-bold" style={{ fontSize: '1rem' }}>
          MotoPark
        </span>
        <span
          className="font-mono font-bold text-[#0f0f0f] bg-[#d4a853] rounded px-2"
          style={{ fontSize: '0.6875rem', padding: '0.125rem 0.5rem' }}
        >
          MY
        </span>
      </div>
      <button
        className="font-heading font-semibold bg-[#d4a853] text-[#0f0f0f] hover:bg-[#e5bc6a] transition-colors"
        style={{ fontSize: '0.8125rem', padding: '0.5rem 1.25rem', borderRadius: '9999px' }}
      >
        Add Spot
      </button>
    </nav>
  );
}

// ─── Hero ───
function Hero({
  searchQuery,
  setSearchQuery,
  activeFilter,
  setActiveFilter,
}: {
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  activeFilter: FilterPill;
  setActiveFilter: (f: FilterPill) => void;
}) {
  const stats = getAllStats();

  return (
    <section className="pt-16 pb-8 px-[clamp(1rem,4vw,3rem)]">
      {/* Stats: all values COMPUTED from raw data, see src/data/stats.ts */}
      <div className="flex flex-wrap justify-center gap-8 md:gap-16 mb-8 mt-4">
        {stats.slice(0, 3).map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-1">
            <span className="font-heading font-bold text-[#d4a853]" style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', lineHeight: 1 }}>
              {stat.value}
            </span>
            <span className="font-body text-center" style={{ fontSize: '0.75rem', color: 'rgba(245,242,237,0.55)', letterSpacing: '0.04em' }}>
              {stat.label}
            </span>
          </div>
        ))}
      </div>

      {/* Headline */}
      <h1
        className="font-heading font-bold text-[#f5f2ed] text-center mx-auto"
        style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', lineHeight: 1.05, maxWidth: '700px' }}
      >
        Where do you park your bike?
      </h1>
      <p
        className="font-body text-center mx-auto mt-3"
        style={{ fontSize: '0.875rem', color: 'rgba(245,242,237,0.55)', lineHeight: 1.6, maxWidth: '480px' }}
      >
        Find safe, legal motorcycle parking spots across Malaysia. Crowdsourced by riders, for riders.
      </p>

      {/* Search */}
      <div className="flex justify-center mt-5">
        <div
          className="flex items-center gap-2 w-full"
          style={{ maxWidth: '560px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '9999px', padding: '0.5rem 0.5rem 0.5rem 1.25rem' }}
        >
          <Search size={16} style={{ color: 'rgba(245,242,237,0.35)', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search area, mall, or street name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none font-body"
            style={{ fontSize: '0.875rem', color: '#f5f2ed' }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-[rgba(245,242,237,0.35)] hover:text-[#f5f2ed] transition-colors" style={{ flexShrink: 0 }}>
              <X size={16} />
            </button>
          )}
          <button
            className="font-heading font-semibold bg-[#d4a853] text-[#0f0f0f] hover:bg-[#e5bc6a] transition-colors"
            style={{ fontSize: '0.8125rem', padding: '0.5rem 1.25rem', borderRadius: '9999px', flexShrink: 0 }}
          >
            Search
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex justify-center mt-4">
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
          {FILTER_PILLS.map((pill) => (
            <button
              key={pill}
              onClick={() => setActiveFilter(pill)}
              className="font-body whitespace-nowrap transition-all duration-200"
              style={{
                fontSize: '0.8125rem',
                padding: '0.375rem 0.875rem',
                borderRadius: '9999px',
                background: activeFilter === pill ? '#d4a853' : 'rgba(255,255,255,0.04)',
                color: activeFilter === pill ? '#0f0f0f' : 'rgba(245,242,237,0.55)',
                border: activeFilter === pill ? 'none' : '1px solid rgba(255,255,255,0.08)',
                fontWeight: activeFilter === pill ? 600 : 400,
              }}
            >
              {pill}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Spot Card ───
function SpotCard({
  spot,
  isSelected,
  onClick,
}: {
  spot: ParkingSpot;
  isSelected: boolean;
  onClick: () => void;
}) {
  const feeText = spot.fee === 0 ? 'Free' : `RM ${spot.fee}/${spot.feeUnit}`;
  const fullStars = Math.floor(spot.rating);
  const hasHalf = spot.rating - fullStars >= 0.3;

  return (
    <div
      onClick={onClick}
      className="cursor-pointer transition-all duration-200"
      style={{
        background: isSelected ? 'rgba(212,168,83,0.06)' : 'rgba(255,255,255,0.04)',
        border: `1px solid ${isSelected ? 'rgba(212,168,83,0.3)' : 'rgba(255,255,255,0.08)'}`,
        borderRadius: '0.75rem',
        padding: '1.25rem',
      }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2 mb-1">
        <h3 className="font-heading font-semibold text-[#f5f2ed]" style={{ fontSize: '0.9375rem' }}>
          {spot.name}
        </h3>
        <span
          className="font-mono flex-shrink-0"
          style={{
            fontSize: '0.75rem',
            color: '#d4a853',
            background: 'rgba(212,168,83,0.1)',
            padding: '0.125rem 0.5rem',
            borderRadius: '0.25rem',
          }}
        >
          {feeText}
        </span>
      </div>

      {/* Address */}
      <p className="flex items-center gap-1 mb-2" style={{ fontSize: '0.75rem', color: 'rgba(245,242,237,0.35)' }}>
        <MapPin size={11} />
        {spot.address}
      </p>

      {/* Features */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 mb-2">
        {spot.features.map((f) => (
          <span key={f} className="flex items-center gap-1" style={{ fontSize: '0.6875rem', color: 'rgba(245,242,237,0.55)' }}>
            <FeatureIcon feature={f} className="text-[rgba(245,242,237,0.4)]" />
            {FEATURE_LABELS[f]}
          </span>
        ))}
      </div>

      {/* Rating */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              size={12}
              fill={i < fullStars ? '#d4a853' : i === fullStars && hasHalf ? '#d4a853' : 'none'}
              color={i < fullStars || (i === fullStars && hasHalf) ? '#d4a853' : 'rgba(255,255,255,0.1)'}
            />
          ))}
        </div>
        <span className="font-mono text-[#f5f2ed]" style={{ fontSize: '0.8125rem' }}>{spot.rating}</span>
        <span style={{ fontSize: '0.6875rem', color: 'rgba(245,242,237,0.35)' }}>({spot.reviewCount} reviews)</span>
      </div>
    </div>
  );
}

// ─── Map FlyTo Controller ───
function MapController({ selectedSpot }: { selectedSpot: string | null }) {
  const map = useMap();
  useEffect(() => {
    if (selectedSpot) {
      const spot = PARKING_SPOTS.find((s) => s.id === selectedSpot);
      if (spot) {
        map.flyTo([spot.lat, spot.lng], 15, { duration: 1 });
      }
    }
  }, [selectedSpot, map]);
  return null;
}

// ─── Custom Marker Icon ───
function createCustomIcon(isSelected: boolean): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: isSelected ? [32, 32] : [24, 24],
    iconAnchor: isSelected ? [16, 16] : [12, 12],
    html: `<div style="
      width: 100%; height: 100%; border-radius: 50%;
      background: ${isSelected ? '#fff' : 'rgba(212,168,83,0.9)'};
      border: 2.5px solid #d4a853;
      box-shadow: 0 2px 8px rgba(0,0,0,0.5);
      display: flex; align-items: center; justify-content: center;
      transition: all 0.2s ease;
    ">
      <svg width="${isSelected ? 18 : 14}" height="${isSelected ? 18 : 14}" viewBox="0 0 24 24" fill="none" stroke="#0f0f0f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/>
        <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/>
      </svg>
    </div>`,
  });
}

// ─── Interactive Map (Leaflet + OpenStreetMap) ───
function InteractiveMap({
  spots,
  selectedSpot,
  onMarkerClick,
}: {
  spots: ParkingSpot[];
  selectedSpot: string | null;
  onMarkerClick: (id: string) => void;
  hoveredSpot: string | null;
  setHoveredSpot: (id: string | null) => void;
}) {
  return (
    <div className="relative w-full h-full" style={{ minHeight: '350px' }}>
      <MapContainer
        center={[3.139, 101.6869]}
        zoom={12}
        style={{ width: '100%', height: '100%', minHeight: '350px', background: '#0f0f0f' }}
        zoomControl={false}
      >
        {/* Dark theme map tiles - CartoDB Dark Matter */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={19}
        />
        <MapController selectedSpot={selectedSpot} />
        {spots.map((spot) => {
          const isSelected = selectedSpot === spot.id;
          return (
            <Marker
              key={spot.id}
              position={[spot.lat, spot.lng]}
              icon={createCustomIcon(isSelected)}
              eventHandlers={{
                click: () => onMarkerClick(spot.id),
              }}
            >
              <Popup
                className="custom-popup"
                closeButton={false}
              >
                <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#f5f2ed', marginBottom: '0.25rem' }}>
                    {spot.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#d4a853', fontFamily: "'JetBrains Mono', monospace" }}>
                    {spot.fee === 0 ? 'Free' : `RM ${spot.fee}/${spot.feeUnit}`}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Spot count */}
      <div
        className="absolute bottom-3 left-3 z-[400] font-body bg-[rgba(15,15,15,0.9)] border"
        style={{
          fontSize: '0.6875rem',
          color: 'rgba(245,242,237,0.55)',
          padding: '0.375rem 0.75rem',
          borderRadius: '0.375rem',
          borderColor: 'rgba(255,255,255,0.08)',
        }}
      >
        {spots.length} spots shown
      </div>
    </div>
  );
}

// ─── Submit Form ───
function SubmitForm() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div
        className="mx-auto text-center"
        style={{ maxWidth: '480px', padding: '2rem', background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '0.75rem' }}
      >
        <div className="font-heading font-bold text-[#22c55e] mb-2" style={{ fontSize: '1.25rem' }}>
          Thanks for contributing!
        </div>
        <p className="font-body" style={{ fontSize: '0.875rem', color: 'rgba(245,242,237,0.55)' }}>
          Your spot has been submitted for review. Riders all over Malaysia appreciate you.
        </p>
      </div>
    );
  }

  return (
    <form
      className="mx-auto flex flex-col gap-4"
      style={{ maxWidth: '480px' }}
      onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}
    >
      <input
        type="text"
        placeholder="Spot name (e.g., Lot 10 Motorcycle Parking)"
        className="font-body w-full bg-[rgba(255,255,255,0.06)] border outline-none focus:border-[#d4a853] text-[#f5f2ed] placeholder-[rgba(245,242,237,0.25)] transition-colors"
        style={{ borderColor: 'rgba(255,255,255,0.08)', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', fontSize: '0.875rem' }}
        required
      />
      <input
        type="text"
        placeholder="Address / Area"
        className="font-body w-full bg-[rgba(255,255,255,0.06)] border outline-none focus:border-[#d4a853] text-[#f5f2ed] placeholder-[rgba(245,242,237,0.25)] transition-colors"
        style={{ borderColor: 'rgba(255,255,255,0.08)', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', fontSize: '0.875rem' }}
        required
      />
      <div className="relative">
        <select
          className="font-body w-full bg-[rgba(255,255,255,0.06)] border outline-none focus:border-[#d4a853] text-[#f5f2ed] transition-colors appearance-none"
          style={{ borderColor: 'rgba(255,255,255,0.08)', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', fontSize: '0.875rem' }}
          defaultValue=""
        >
          <option value="" disabled className="bg-[#0f0f0f]">Parking fee</option>
          <option value="0" className="bg-[#0f0f0f]">Free</option>
          <option value="0.5" className="bg-[#0f0f0f]">RM 0.50</option>
          <option value="1" className="bg-[#0f0f0f]">RM 1.00</option>
          <option value="2" className="bg-[#0f0f0f]">RM 2.00</option>
          <option value="3" className="bg-[#0f0f0f]">RM 3.00</option>
          <option value="5" className="bg-[#0f0f0f]">RM 5.00</option>
        </select>
        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[rgba(245,242,237,0.35)] pointer-events-none" />
      </div>
      <div className="flex flex-wrap gap-2">
        {FEATURE_LIST.map((f) => (
          <label
            key={f}
            className="flex items-center gap-1.5 cursor-pointer select-none font-body"
            style={{ fontSize: '0.8125rem', color: 'rgba(245,242,237,0.55)', padding: '0.375rem 0.75rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '9999px' }}
          >
            <input type="checkbox" className="accent-[#d4a853]" />
            <FeatureIcon feature={f} className="text-[rgba(245,242,237,0.4)]" />
            {FEATURE_LABELS[f]}
          </label>
        ))}
      </div>
      <textarea
        placeholder="Anything else riders should know?"
        rows={3}
        className="font-body w-full bg-[rgba(255,255,255,0.06)] border outline-none focus:border-[#d4a853] text-[#f5f2ed] placeholder-[rgba(245,242,237,0.25)] transition-colors resize-none"
        style={{ borderColor: 'rgba(255,255,255,0.08)', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', fontSize: '0.875rem' }}
      />
      <button
        type="submit"
        className="font-heading font-bold w-full bg-[#d4a853] text-[#0f0f0f] hover:bg-[#e5bc6a] active:scale-[0.98] transition-all"
        style={{ fontSize: '0.9375rem', padding: '0.75rem', borderRadius: '0.75rem' }}
      >
        Submit Spot
      </button>
    </form>
  );
}

// ─── Sources ───
function Sources() {
  return (
    <div className="flex justify-center px-[clamp(1rem,4vw,3rem)] pb-5">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span className="font-mono font-bold" style={{ fontSize: '0.625rem', color: 'rgba(245,242,237,0.2)', letterSpacing: '0.06em' }}>
          SOURCES
        </span>
        <span style={{ color: 'rgba(245,242,237,0.1)' }}>|</span>
        <a href="https://www.mot.gov.my/en/land/reports/quarterly-statistics-of-land-transport" target="_blank" rel="noopener noreferrer" className="font-body hover:text-[#d4a853] transition-colors" style={{ fontSize: '0.6875rem', color: 'rgba(245,242,237,0.3)', letterSpacing: '0.02em' }}>
          46.6% from MOT.gov.my
        </a>
        <span style={{ color: 'rgba(245,242,237,0.1)' }}>|</span>
        <a href="https://data.gov.my/dashboard/car-popularity" target="_blank" rel="noopener noreferrer" className="font-body hover:text-[#d4a853] transition-colors" style={{ fontSize: '0.6875rem', color: 'rgba(245,242,237,0.3)', letterSpacing: '0.02em' }}>
          3.3M from data.gov.my
        </a>
        <span style={{ color: 'rgba(245,242,237,0.1)' }}>|</span>
        <span className="font-body" style={{ fontSize: '0.6875rem', color: 'rgba(245,242,237,0.3)', letterSpacing: '0.02em' }}>
          12 calculated from dataset
        </span>
        <span style={{ color: 'rgba(245,242,237,0.1)' }}>|</span>
        <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer" className="font-body hover:text-[#d4a853] transition-colors" style={{ fontSize: '0.6875rem', color: 'rgba(245,242,237,0.3)', letterSpacing: '0.02em' }}>
          Map: OpenStreetMap
        </a>
      </div>
    </div>
  );
}

// ─── Footer ───
function Footer() {
  return (
    <footer
      className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2"
      style={{
        padding: '2rem clamp(1rem, 4vw, 3rem)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div className="flex items-center gap-2">
        <Bike size={16} className="text-[#d4a853]" />
        <span className="font-heading font-bold text-[#f5f2ed]" style={{ fontSize: '0.875rem' }}>
          MotoPark MY
        </span>
        <span className="font-body" style={{ fontSize: '0.75rem', color: 'rgba(245,242,237,0.35)' }}>
          Crowdsourced motorcycle parking for Malaysia.
        </span>
      </div>
      <span className="font-body" style={{ fontSize: '0.75rem', color: 'rgba(245,242,237,0.25)' }}>
        Data from OpenStreetMap
      </span>
    </footer>
  );
}

// ─── Main App ───
export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterPill>('All');
  const [selectedSpot, setSelectedSpot] = useState<string | null>(null);
  const [hoveredSpot, setHoveredSpot] = useState<string | null>(null);

  // Filter spots
  const filteredSpots = useMemo(() => {
    let results = [...PARKING_SPOTS];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q)
      );
    }

    // Feature filter
    if (activeFilter === 'Free') {
      results = results.filter((s) => s.fee === 0);
    } else if (activeFilter === 'Covered') {
      results = results.filter((s) => s.features.includes('covered'));
    } else if (activeFilter === '24 Hours') {
      results = results.filter((s) => s.features.includes('24hours'));
    } else if (activeFilter === 'Near Transit') {
      results = results.filter((s) => s.features.includes('transit'));
    } else if (activeFilter === 'Shaded') {
      results = results.filter((s) => s.features.includes('covered') || s.features.includes('lit'));
    }

    return results;
  }, [searchQuery, activeFilter]);

  const handleMarkerClick = useCallback((id: string) => {
    setSelectedSpot(id);
    // Scroll card into view
    const el = document.getElementById(`spot-card-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const handleCardClick = useCallback((id: string) => {
    setSelectedSpot(id);
  }, []);

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Navbar />

      <Hero
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
      />

      {/* Sources */}
      <Sources />

      {/* Map + Spots Section */}
      <section className="flex flex-col lg:flex-row" style={{ minHeight: '500px' }}>
        {/* Left: Spots List */}
        <div
          className="lg:w-[40%] border-t lg:border-r overflow-y-auto scrollbar-thin"
          style={{
            borderColor: 'rgba(255,255,255,0.08)',
            maxHeight: 'calc(100vh - 3rem)',
          }}
        >
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading font-semibold text-[#f5f2ed]" style={{ fontSize: '1.05rem' }}>
                {filteredSpots.length} spot{filteredSpots.length !== 1 ? 's' : ''}
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {filteredSpots.map((spot) => (
                <div key={spot.id} id={`spot-card-${spot.id}`}>
                  <SpotCard
                    spot={spot}
                    isSelected={selectedSpot === spot.id}
                    onClick={() => handleCardClick(spot.id)}
                  />
                </div>
              ))}
              {filteredSpots.length === 0 && (
                <div className="text-center py-12">
                  <p className="font-body" style={{ fontSize: '0.875rem', color: 'rgba(245,242,237,0.35)' }}>
                    No spots match your search.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Map */}
        <div className="lg:w-[60%] border-t" style={{ borderColor: 'rgba(255,255,255,0.08)', minHeight: '350px' }}>
          <InteractiveMap
            spots={filteredSpots}
            selectedSpot={selectedSpot}
            onMarkerClick={handleMarkerClick}
            hoveredSpot={hoveredSpot}
            setHoveredSpot={setHoveredSpot}
          />
        </div>
      </section>

      {/* Submit Section */}
      <section
        className="py-10 px-[clamp(1rem,4vw,3rem)]"
        style={{ background: 'rgba(212, 168, 83, 0.02)' }}
      >
        <h2
          className="font-heading font-semibold text-[#f5f2ed] text-center mb-6"
          style={{ fontSize: '1.25rem' }}
        >
          Found a spot? Share it with the community.
        </h2>
        <SubmitForm />
      </section>

      <Footer />
    </div>
  );
}
