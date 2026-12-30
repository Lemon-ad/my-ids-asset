import { useEffect, useRef, useState } from 'react';
import { Box, CheckCircle2, Home, MapPin, Wrench, Truck } from 'lucide-react';
import client from '@/assets/client-site-clean.asset.json';
import warehouse from '@/assets/warehouse.asset.json';
import repair from '@/assets/repair-centre.asset.json';
import truckRight from '@/assets/delivery-right.asset.json';
import truckLeft from '@/assets/delivery-left.asset.json';

const locations = [
  { id: 'client', name: 'Client Site', subtitle: 'Installation & on-site stock', asset: client.url, Icon: MapPin, rows: [['Total Parts', '1,794'], ['Parts Available', '1,482'], ['Broken Parts', '312']] },
  { id: 'warehouse', name: 'Warehouse', subtitle: 'Central stock', asset: warehouse.url, Icon: Home, rows: [['Total Parts', '4,626'], ['Parts Available', '4,214'], ['Broken Parts', '412']] },
  { id: 'repair', name: 'Repair Centre', subtitle: 'Inspection & repair', asset: repair.url, Icon: Wrench, rows: [['Under Repair', '312'], ['Completed / In Transit', '56']] },
];

type RoadPoint = { x: number; y: number };
export function connectedRoadPath(client: RoadPoint, warehouse: RoadPoint, repair: RoadPoint) {
  const ground = Math.max(client.y, warehouse.y, repair.y) + 28;
  const first = (client.x + warehouse.x) / 2;
  const second = (warehouse.x + repair.x) / 2;
  return `M ${client.x} ${client.y} C ${client.x + 36} ${ground} ${first - 36} ${ground} ${first} ${ground} C ${first + 36} ${ground} ${warehouse.x - 42} ${warehouse.y} ${warehouse.x} ${warehouse.y} C ${warehouse.x + 42} ${warehouse.y} ${second - 36} ${ground} ${second} ${ground} C ${second + 36} ${ground} ${repair.x - 36} ${ground} ${repair.x} ${repair.y}`;
}

// A single open-road shuttle: ease to a stop, hold, then return without wrapping position.
export function deliveryPosition(milliseconds: number) {
  const halfCycle = 24000;
  const cycle = milliseconds % (halfCycle * 2);
  const returning = cycle >= halfCycle;
  const phase = cycle % halfCycle;
  const travel = Math.min(phase / 22000, 1);
  const eased = (1 - Math.cos(Math.PI * travel)) / 2;
  return { progress: returning ? 1 - eased : eased, returning };
}

export function PartsMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState({ height: 285, path: connectedRoadPath({x:235,y:200},{x:540,y:175},{x:765,y:200}), start: {x:235,y:200} });
  const roadPath = useRef<SVGPathElement>(null);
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
      const client = anchor('client', .78, .90);
      const warehouse = anchor('warehouse', .60, .94);
      const repair = anchor('repair', .23, .88);
      if (client && warehouse && repair) setGeometry({ height: bounds.height / bounds.width * 1000, path: connectedRoadPath(client, warehouse, repair), start: client });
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
    const path = roadPath.current;
    if (!ready || paused || !path || typeof path.getTotalLength !== 'function') return;
    const length = path.getTotalLength();
    let frame = 0;
    let previous: number | null = null;
    const move = (now: number) => {
      if (previous !== null) elapsed.current += Math.min(now - previous, 80);
      previous = now;
      const vehicle = truck.current;
      if (vehicle) {
        const { progress, returning } = deliveryPosition(elapsed.current);
        const point = path.getPointAtLength(progress * length);
        vehicle.setAttribute('transform', `translate(${point.x} ${point.y})`);
        vehicle.querySelector('image')?.setAttribute('href', returning ? truckLeft.url : truckRight.url);
      }
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [ready, paused, geometry.path]);
  useEffect(() => { setReady(true); setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  const active = hovered ?? selected;
  return <section className="map-section" aria-label="Interactive parts movement map" onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setHovered(null); } }}>
    <div className="map-heading"><span><span className="status-dot" /> PARTS MOVEMENT MAP</span><span className="map-hint">Hover or tap a location to explore</span></div>

          <div ref={scene} className="logistics-scene" data-testid="logistics-scene" onClick={() => setSelected(null)}>
            <div className="scene-aura" />
            <svg className="connected-road" viewBox={`0 0 1000 ${geometry.height}`} preserveAspectRatio="none" role="img" aria-label="Illuminated logistics road with one IDS delivery truck">
              <defs>
                <linearGradient id="road-asphalt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--road-surface)"/><stop offset="1" stopColor="var(--panel-depth)"/></linearGradient>
                <path ref={roadPath} id="delivery-path" d={geometry.path}/>
              </defs>
              <use href="#delivery-path" className="road-foundation" transform="translate(0 4)"/>
              <use href="#delivery-path" className="road-edge-glow"/>
              <use href="#delivery-path" className="road-edge"/>
              <use href="#delivery-path" className="road-asphalt"/>
              <use href="#delivery-path" className="road-lane"/>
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
              <g ref={truck} className="delivery-truck" data-testid="delivery-truck" transform={`translate(${geometry.start.x} ${geometry.start.y})`} role="button" tabIndex={0} aria-label={ready ? (paused ? 'Play truck animation' : 'Pause truck animation') : 'IDS delivery truck'} onClick={e => { e.stopPropagation(); setPaused(!paused); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPaused(!paused); } }}>
                <title>{paused ? 'Select truck to resume movement' : 'Select truck to pause movement'}</title>
                <image href={truckRight.url} x="-35" y="-33" width="70" height="34" />
              </g>
            </svg>
          </div>
        <div className="map-footer"><span><Truck size={13}/> Illustrative movement <span className="footer-divider"/> Fixed map view</span></div>
  </section>;
}
