import { useEffect, useRef, useState } from 'react';
import { Box, CheckCircle2, Home, MapPin, Wrench, Truck } from 'lucide-react';
import client from '@/assets/client-site-clean.asset.json';
import warehouse from '@/assets/warehouse.asset.json';
import repair from '@/assets/repair-centre.asset.json';
import truckRight from '@/assets/delivery-right.asset.json';

const locations = [
  { id: 'client', name: 'Client Site', subtitle: 'Installation & on-site stock', asset: client.url, Icon: MapPin, rows: [['Total Parts', '1,794'], ['Parts Available', '1,482'], ['Broken Parts', '312']] },
  { id: 'warehouse', name: 'Warehouse', subtitle: 'Central stock', asset: warehouse.url, Icon: Home, rows: [['Total Parts', '4,626'], ['Parts Available', '4,214'], ['Broken Parts', '412']] },
  { id: 'repair', name: 'Repair Centre', subtitle: 'Inspection & repair', asset: repair.url, Icon: Wrench, rows: [['Under Repair', '312'], ['Completed / In Transit', '56']] },
];

type RoadPoint = { x: number; y: number };
type RoadAnchors = { client: RoadPoint; warehouse: RoadPoint; repair: RoadPoint };
const TILT = 0.66; // ground-plane depth is foreshortened by the same camera tilt as the building platforms
const n = (value: number) => Math.round(value * 100) / 100;

// Reference road: one wide, shallow U. It leaves the Client Site platform, drops through one smooth bend
// onto a long straight that runs directly along the Warehouse platform's front edge, then rises through a
// mirrored bend into the Repair Centre platform. Nothing else: no side lanes and no return lane.
// Ground coordinates are projected by screen y = backY + TILT * ground y.
export function roadNetwork(anchors: RoadAnchors, sceneHeight: number, unit = 1) {
  const fullBand = Math.max(24, 11 * unit);
  const top = Math.max(anchors.client.y, anchors.repair.y);
  // The straight's back edge tucks under the warehouse front edge, and always sits below both outer joins.
  const centre = (size: number) => Math.max(anchors.warehouse.y + size / 2, top + size * 0.6);
  const limit = (size: number) => sceneHeight - 1 - size * 0.3 - size / 2;
  // On very short maps the whole road is scaled down rather than pushed out of the map.
  const band = centre(fullBand) > limit(fullBand) ? fullBand * 0.8 : fullBand;
  const width = band / TILT;
  const slab = band * 0.3;
  const left = anchors.client.x;
  const right = anchors.repair.x;
  const straight = Math.min(centre(band), Math.max(limit(band), top + band * 0.6));
  const backY = Math.min(anchors.client.y, anchors.repair.y) - band;
  const depth = (straight - backY) / TILT;
  const r = Math.min(width * 2.5, (right - left) * 0.17);
  const clientY = (anchors.client.y - backY) / TILT;
  const repairY = (anchors.repair.y - backY) / TILT;
  const loop = `M ${n(left)} ${n(clientY)} C ${n(left + r * 0.45)} ${n(clientY + (depth - clientY) * 0.55)} ${n(left + r * 0.4)} ${n(depth)} ${n(left + r)} ${n(depth)} H ${n(right - r)} C ${n(right - r * 0.4)} ${n(depth)} ${n(right - r * 0.45)} ${n(repairY + (depth - repairY) * 0.55)} ${n(right)} ${n(repairY)}`;
  const span = right - left - r * 2;
  const chevrons = [{ x: left + r + span * 0.22, y: depth }, { x: left + r + span * 0.78, y: depth }];
  return { height: sceneHeight, backY, depth, band, width, slab, left, right, radius: r, loop, chevrons, truckScale: band / 17, run: { from: left + r, to: right - r, y: straight } };
}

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

const defaultAnchors: RoadAnchors = { client: { x: 266, y: 156.5 }, warehouse: { x: 500, y: 190 }, repair: { x: 737, y: 161 } };

export function PartsMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState(() => roadNetwork(defaultAnchors, 285));
  useEffect(() => {
    const container = scene.current;
    if (!container) return;
    const measure = () => {
      const bounds = container.getBoundingClientRect();
      if (!bounds.width) return;
      const anchor = (id: string, x: number, y: number) => {
        const image = container.querySelector(`.location-${id} .building-target > img`);
        const box = image?.getBoundingClientRect();
        if (!box || !box.height) return null;
        const scale = 1000 / bounds.width;
        return { x: (box.left - bounds.left + box.width * x) * scale, y: (box.top - bounds.top + box.height * y) * scale };
      };
      // The outer joins sit just inside each platform's inner corner; the warehouse point is its front edge.
      const client = anchor('client', .9, .75);
      const warehouse = anchor('warehouse', .5, .95);
      const repair = anchor('repair', .1, .76);
      if (client && warehouse && repair) setGeometry(roadNetwork({ client, warehouse, repair }, bounds.height / bounds.width * 1000, 1000 / bounds.width));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    container.querySelectorAll('.building-target > img').forEach(image => observer.observe(image));
    measure();
    return () => observer.disconnect();
  }, []);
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
        const { x, y, opacity } = truckRun(elapsed.current, geometry.run, geometry.truckScale);
        vehicle.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        vehicle.setAttribute('opacity', opacity.toFixed(3));
      }
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [ready, paused, geometry.run.from, geometry.run.to, geometry.run.y, geometry.truckScale]);
  useEffect(() => { setReady(true); setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  const active = hovered ?? selected;
  return <section className="map-section" aria-label="Interactive parts movement map" onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setHovered(null); } }}>
    <div className="map-heading"><span><span className="status-dot" /> PARTS MOVEMENT MAP</span><span className="map-hint">Hover or tap a location to explore</span></div>

          <div ref={scene} className="logistics-scene" data-testid="logistics-scene" onClick={() => setSelected(null)}>
            <div className="scene-aura" />
            <svg className="connected-road" viewBox={`0 0 1000 ${geometry.height}`} preserveAspectRatio="none" role="img" aria-label="Illuminated logistics loop road with one IDS delivery truck" data-run={`${n(geometry.run.from)} ${n(geometry.run.to)} ${n(geometry.run.y)}`}>
              <defs>
                <path id="road-loop" d={geometry.loop}/>
              </defs>
              <g transform={`translate(0 ${n(geometry.backY + geometry.slab + 3)}) scale(1 ${TILT})`}><use href="#road-loop" className="road-shadow" strokeWidth={n(geometry.width + 4)}/></g>
              <g transform={`translate(0 ${n(geometry.backY + geometry.slab)}) scale(1 ${TILT})`}><use href="#road-loop" className="road-slab" strokeWidth={n(geometry.width)}/></g>
              <g transform={`translate(0 ${n(geometry.backY + geometry.slab / 2)}) scale(1 ${TILT})`}><use href="#road-loop" className="road-slab" strokeWidth={n(geometry.width)}/></g>
              <g transform={`translate(0 ${n(geometry.backY)}) scale(1 ${TILT})`} data-testid="road-ground">
                <use href="#road-loop" className="road-edge-glow" strokeWidth={n(geometry.width + 2)}/>
                <use href="#road-loop" className="road-edge" strokeWidth={n(geometry.width)}/>
                <use href="#road-loop" className="road-asphalt" strokeWidth={n(geometry.width - 4.5)}/>
                <use href="#road-loop" className="road-lane" strokeWidth="2"/>
                {geometry.chevrons.map(({ x, y }) => <g key={x} className="road-chevron" transform={`translate(${n(x)} ${n(y)}) scale(${n(geometry.width / 25.5)})`}>
                  <line x1="-9" x2="9" className="road-chevron-base"/>
                  <polyline points="-7,-5.5 -1.5,0 -7,5.5"/><polyline points="0.5,-5.5 6,0 0.5,5.5"/>
                </g>)}
              </g>
            </svg>
            {locations.map(({ id, name, subtitle, asset, Icon, rows }) => <div key={id} className={`location location-${id} ${active === id ? 'is-active' : ''}`}>
              <button className="building-target" aria-label={`Explore ${name}`} aria-expanded={active === id} onMouseEnter={() => setHovered(id)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(id)} onBlur={() => setHovered(null)} onClick={e => { e.stopPropagation(); setHovered(null); setSelected(selected === id ? null : id); }}>
                <span className="location-label"><Icon size={24}/><span><strong>{name}</strong><small>{subtitle}</small></span></span>
                <img src={asset} alt={`${name} building model`} draggable={false} fetchPriority="high" />
                <span className="platform-neon" aria-hidden="true"><img src={asset} alt="" draggable={false}/></span>
              </button>
              <div className="inventory-tooltip" role="status" aria-label={`${name} inventory`} aria-hidden={active !== id}>
                <header>{name}<span>LOCATION INVENTORY</span></header>
                {rows.map(([label, value], i) => <div key={label}>{i === 0 ? <Box size={16}/> : i === 1 ? <CheckCircle2 size={16}/> : <Wrench size={16}/>}<span>{label}</span><strong>{value}</strong></div>)}
              </div>
            </div>)}
            <svg className="connected-road connected-truck-layer" viewBox={`0 0 1000 ${geometry.height}`} preserveAspectRatio="none" aria-hidden="false">
              <g ref={truck} className="delivery-truck" data-testid="delivery-truck" transform={`translate(${n(truckRun(0, geometry.run, geometry.truckScale).x)} ${n(geometry.run.y)})`} role="button" tabIndex={0} aria-label={ready ? (paused ? 'Play truck animation' : 'Pause truck animation') : 'IDS delivery truck'} onClick={e => { e.stopPropagation(); setPaused(!paused); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPaused(!paused); } }}>
                <title>{paused ? 'Select truck to resume movement' : 'Select truck to pause movement'}</title>
                <g transform={`scale(${n(geometry.truckScale)})`}>
                  <image href={truckRight.url} x="-28" y="-24" width="56" height="27"/>
                </g>
              </g>
            </svg>
          </div>
        <div className="map-footer"><span><Truck size={13}/> Illustrative movement <span className="footer-divider"/> Fixed map view</span></div>
  </section>;
}
