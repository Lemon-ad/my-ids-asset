import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Box, CheckCircle2, Home, MapPin, Wrench } from 'lucide-react';
import client from '@/assets/client-site-clean.asset.json';
import warehouse from '@/assets/warehouse-replacement.png.asset.json';
import repair from '@/assets/repair-centre.asset.json';
import truckRight from '@/assets/delivery-right.asset.json';
import road from '@/assets/road-u.png.asset.json';

const locations = [
  { id: 'client', name: 'Client Site', subtitle: 'Installation & on-site stock', asset: client.url, Icon: MapPin, page: 'My Inventory', rows: [['Total Parts', '1,794'], ['Parts Available', '1,482'], ['Broken Parts', '312']] },
  { id: 'warehouse', name: 'Warehouse', subtitle: 'Central stock', asset: warehouse.url, Icon: Home, page: 'My Inventory', rows: [['Total Parts', '4,626'], ['Parts Available', '4,214'], ['Broken Parts', '412']] },
  { id: 'repair', name: 'Repair Centre', subtitle: 'Inspection & repair', asset: repair.url, Icon: Wrench, page: 'Repair Tracking', rows: [['Under Repair', '312'], ['Completed / In Transit', '56']] },
];

// The map is a fixed blueprint measured from the reference screenshot: a 1000 x 290.7 stage in which the
// supplied road model and the three buildings keep the same positions at every screen size.
export const STAGE = { width: 1000, height: 290.7 };
// The supplied U-shaped road, flattened so it reads as a quiet ground-level lane. Its two rising ends sit
// underneath the Client Site and Repair Centre platforms; its straight passes the Warehouse front.
export const ROAD = { left: 202, width: 596, top: 212.7, height: 66, lane: 0.706, straightFrom: 0.157, straightTo: 0.843 };
export const TRUCK_SCALE = 1.4;
export const TRUCK_RUN = { from: ROAD.left + ROAD.width * ROAD.straightFrom, to: ROAD.left + ROAD.width * ROAD.straightTo, y: ROAD.top + ROAD.height * ROAD.lane };
const n = (value: number) => Math.round(value * 100) / 100;
const roadBox = { left: `${ROAD.left / STAGE.width * 100}%`, width: `${ROAD.width / STAGE.width * 100}%`, top: `${ROAD.top / STAGE.height * 100}%`, height: `${ROAD.height / STAGE.height * 100}%` } satisfies CSSProperties;

// One fixed truck view on the long front straight: constant speed, same lane line, and a soft fade at both
// ends so the lap restarts without any visible jump. Purely time-based, so frame rate does not affect it.
type TruckRun = { from: number; to: number; y: number };
export function truckRun(milliseconds: number, run: TruckRun, scale = 1) {
  const length = run.to - run.from;
  const period = length / (0.03 * scale);
  const distance = ((milliseconds / period + 0.35) % 1) * length;
  const fade = Math.min(48 * scale, length / 4);
  return { x: run.from + distance, y: run.y, opacity: Math.max(0, Math.min(1, distance / fade, (length - distance) / fade)) };
}

// Clicking a building opens its page. On a touch screen the first tap only reveals the stock card (there is
// no hover there), and a second tap on the same building opens the page.
export function PartsMap({ onOpen }: { onOpen?: (id: string) => void }) {
  const touched = useRef(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const truck = useRef<SVGGElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    if (!ready || paused) return;
    let frame = 0;
    let previous: number | null = null;
    const move = (now: number) => {
      if (previous !== null) elapsed.current += Math.min(now - previous, 100);
      previous = now;
      const vehicle = truck.current;
      if (vehicle) {
        const { x, y, opacity } = truckRun(elapsed.current, TRUCK_RUN, TRUCK_SCALE);
        vehicle.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        vehicle.setAttribute('opacity', opacity.toFixed(3));
      }
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [ready, paused]);
  useEffect(() => { setReady(true); setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  const active = hovered ?? selected;
  return <section className="map-section" aria-label="Interactive parts movement map" onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setHovered(null); } }}>
    <div className="map-heading"><div><h2>Live parts movement</h2><p>Select a location or hover to see its current stock</p></div><ul className="map-legend" aria-label="Locations"><li className="legend-client">Client Site</li><li className="legend-warehouse">Warehouse</li><li className="legend-repair">Repair</li></ul></div>
    <div className="logistics-scene" data-testid="logistics-scene" onClick={() => setSelected(null)}>
          <div className="scene-stage" data-testid="scene-stage">
            <div className="scene-aura" />
            <img className="road-model" data-testid="road-model" src={road.url} alt="Illuminated U-shaped logistics road linking the three locations" style={roadBox} draggable={false}/>
            {locations.map(({ id, name, subtitle, asset, Icon, rows, page }) => <div key={id} className={`location location-${id} ${active === id ? 'is-active' : ''}`}>
              <button className="building-target" aria-label={`Explore ${name}`} aria-expanded={active === id} onMouseEnter={() => setHovered(id)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(id)} onBlur={() => setHovered(null)} onTouchStart={() => { touched.current = true; }} onClick={e => { e.stopPropagation(); const tap = touched.current; touched.current = false; setHovered(null); if (tap && selected !== id) { setSelected(id); return; } setSelected(null); onOpen?.(id); }}>
                <span className="location-label"><Icon size={24}/><span><strong>{name}</strong><small>{subtitle}</small></span></span>
                <img src={asset} alt={`${name} building model`} draggable={false} fetchPriority="high" />
                <span className="platform-neon" aria-hidden="true"><img src={asset} alt="" draggable={false}/></span>
              </button>
              <div className="inventory-tooltip" role="status" aria-label={`${name} inventory`} aria-hidden={active !== id}>
                <header>{name}<span>LOCATION INVENTORY</span></header>
                {rows.map(([label, value], i) => <div key={label}>{i === 0 ? <Box size={16}/> : i === 1 ? <CheckCircle2 size={16}/> : <Wrench size={16}/>}<span>{label}</span><strong>{value}</strong></div>)}
                <p className="tooltip-action">Open {page} ›</p>
              </div>
            </div>)}
            <svg className="truck-stage" viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} role="group" aria-label="One IDS delivery truck on the road">
              <g ref={truck} className="delivery-truck" data-testid="delivery-truck" transform={`translate(${n(truckRun(0, TRUCK_RUN, TRUCK_SCALE).x)} ${n(TRUCK_RUN.y)})`} role="button" tabIndex={0} aria-label={ready ? (paused ? 'Play truck animation' : 'Pause truck animation') : 'IDS delivery truck'} onClick={e => { e.stopPropagation(); setPaused(!paused); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPaused(!paused); } }}>
                <title>{paused ? 'Select truck to resume movement' : 'Select truck to pause movement'}</title>
                <g transform={`scale(${TRUCK_SCALE})`}>
                  <image href={truckRight.url} x="-28" y="-24" width="56" height="27"/>
                </g>
              </g>
            </svg>
          </div>
    </div>
  </section>;
}
