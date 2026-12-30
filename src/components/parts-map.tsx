import { useEffect, useRef, useState } from 'react';
import { Box, CheckCircle2, Home, MapPin, Wrench, Truck } from 'lucide-react';
import client from '@/assets/client-site-clean.asset.json';
import warehouse from '@/assets/warehouse.asset.json';
import repair from '@/assets/repair-centre.asset.json';
import truckRight from '@/assets/delivery-right.asset.json';
import truckLeft from '@/assets/delivery-left.asset.json';
import truckDown from '@/assets/delivery-down.asset.json';
import truckDownLeft from '@/assets/delivery-down-left.asset.json';
import truckDownRight from '@/assets/delivery-down-right.asset.json';
import truckUp from '@/assets/delivery-up.asset.json';
import truckUpLeft from '@/assets/delivery-up-left.asset.json';
import truckUpRight from '@/assets/delivery-up-right.asset.json';

const locations = [
  { id: 'client', name: 'Client Site', subtitle: 'Installation & on-site stock', asset: client.url, Icon: MapPin, rows: [['Total Parts', '1,794'], ['Parts Available', '1,482'], ['Broken Parts', '312']] },
  { id: 'warehouse', name: 'Warehouse', subtitle: 'Central stock', asset: warehouse.url, Icon: Home, rows: [['Total Parts', '4,626'], ['Parts Available', '4,214'], ['Broken Parts', '412']] },
  { id: 'repair', name: 'Repair Centre', subtitle: 'Inspection & repair', asset: repair.url, Icon: Wrench, rows: [['Under Repair', '312'], ['Completed / In Transit', '56']] },
];

type RoadPoint = { x: number; y: number };
type RoadAnchors = { client: RoadPoint; warehouse: RoadPoint; repair: RoadPoint; floor: number };
const TILT = 0.66; // ground-plane depth is foreshortened by the same camera tilt as the building platforms
const LOOP_PERIOD = 40000;
const n = (value: number) => Math.round(value * 100) / 100;

// Road geometry in scene units (scene is 1000 wide). Ground coordinates: x as on screen, y = depth from the
// loop's back edge towards the viewer; screen y = backY + TILT * ground y.
export function roadNetwork(anchors: RoadAnchors, sceneHeight: number, unit = 1) {
  const fullBand = Math.max(14, 7 * unit);
  // On very short maps the whole road is scaled down rather than pushed beneath the platforms or out of the map.
  const cramped = sceneHeight - 1 - fullBand * 0.8 - (anchors.floor + fullBand / 2 + 3) < fullBand * 2.3;
  const band = cramped ? fullBand * 0.8 : fullBand;
  const width = band / TILT;
  const slab = band * 0.3;
  const corner = width * 1.5;
  const left = anchors.client.x - corner - width * 1.1;
  const right = anchors.repair.x + corner + width * 1.1;
  const frontLimit = sceneHeight - 1 - slab - band / 2;
  const backIdeal = anchors.floor + band / 2 + 3;
  const minDepth = band * 2.3;
  const room = frontLimit - backIdeal;
  const screenDepth = Math.min(Math.max(room, minDepth), band * 4.4);
  const backY = room >= minDepth ? backIdeal : frontLimit - minDepth;
  const depth = screenDepth / TILT;
  const r = Math.min(corner, depth / 2);
  const loop = `M ${n(left + r)} ${n(depth)} H ${n(right - r)} A ${n(r)} ${n(r)} 0 0 0 ${n(right)} ${n(depth - r)} V ${n(r)} A ${n(r)} ${n(r)} 0 0 0 ${n(right - r)} 0 H ${n(left + r)} A ${n(r)} ${n(r)} 0 0 0 ${n(left)} ${n(r)} V ${n(depth - r)} A ${n(r)} ${n(r)} 0 0 0 ${n(left + r)} ${n(depth)} Z`;
  const branches = [anchors.client, anchors.warehouse, anchors.repair].map(point => {
    const length = Math.max((backY - point.y) / TILT, width * 0.4);
    return { x: point.x, length, fillet: Math.min(width * 0.95, length) };
  });
  const branchPaths = branches.map(({ x, length, fillet }) => `M ${n(x)} 0 V ${n(-length)} M ${n(x - fillet)} 0 A ${n(fillet)} ${n(fillet)} 0 0 0 ${n(x)} ${n(-fillet)} M ${n(x + fillet)} 0 A ${n(fillet)} ${n(fillet)} 0 0 1 ${n(x)} ${n(-fillet)}`).join(' ');
  const branchLanes = branches.filter(branch => branch.length > width * 0.7).map(({ x, length }) => `M ${n(x)} ${n(-width / 2)} V ${n(-length)}`).join(' ');
  const span = right - left;
  const chevrons = [
    { x: left + span * 0.3, y: depth, reverse: false }, { x: left + span * 0.7, y: depth, reverse: false },
    { x: left + span * 0.3, y: 0, reverse: true }, { x: left + span * 0.7, y: 0, reverse: true },
  ];
  return { height: sceneHeight, backY, depth, width, slab, left, right, radius: r, loop, branches, branchPaths, branchLanes, chevrons, truckScale: band / 14, start: { x: left + r, y: backY + TILT * depth } };
}

// Constant-speed circulation: progress wraps from 1 to 0 at the same point of the closed loop.
export function loopProgress(milliseconds: number) {
  return (milliseconds % LOOP_PERIOD) / LOOP_PERIOD;
}

// Eight travel directions from the ground-plane heading: 0 right, 2 towards viewer, 4 left, 6 away.
export function truckHeading(dx: number, dy: number) {
  return ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
}

const truckViews = [
  { url: truckRight.url, w: 56, h: 27, drop: 3 },
  { url: truckDownRight.url, w: 42, h: 33, drop: 8 },
  { url: truckDown.url, w: 22, h: 32, drop: 7 },
  { url: truckDownLeft.url, w: 44.5, h: 33, drop: 8 },
  { url: truckLeft.url, w: 56, h: 27, drop: 3 },
  { url: truckUpLeft.url, w: 45, h: 33, drop: 8 },
  { url: truckUp.url, w: 20, h: 32.7, drop: 7 },
  { url: truckUpRight.url, w: 46, h: 33, drop: 8 },
];
const defaultAnchors: RoadAnchors = { client: { x: 252, y: 171.5 }, warehouse: { x: 560, y: 157 }, repair: { x: 765, y: 178 }, floor: 203 };

export function PartsMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState(() => roadNetwork(defaultAnchors, 285));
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
      // Access points sit just inside each platform's front edge, so every branch ends beneath its platform.
      const client = anchor('client', .85, .831);
      const warehouse = anchor('warehouse', .675, .872);
      const repair = anchor('repair', .2, .871);
      const clientFloor = anchor('client', .5, 1);
      const repairFloor = anchor('repair', .5, 1);
      if (client && warehouse && repair && clientFloor && repairFloor) setGeometry(roadNetwork({ client, warehouse, repair, floor: Math.max(clientFloor.y, repairFloor.y) }, bounds.height / bounds.width * 1000, 1000 / bounds.width));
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
        const distance = loopProgress(elapsed.current) * length;
        const point = path.getPointAtLength(distance);
        const ahead = path.getPointAtLength((distance + 1) % length);
        const heading = truckHeading(ahead.x - point.x, ahead.y - point.y);
        vehicle.setAttribute('transform', `translate(${point.x} ${geometry.backY + TILT * point.y})`);
        if (vehicle.dataset['heading'] !== String(heading)) {
          vehicle.dataset['heading'] = String(heading);
          vehicle.querySelectorAll('image').forEach((view, index) => view.setAttribute('visibility', index === heading ? 'visible' : 'hidden'));
        }
      }
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [ready, paused, geometry.loop, geometry.backY]);
  useEffect(() => { setReady(true); setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  const active = hovered ?? selected;
  return <section className="map-section" aria-label="Interactive parts movement map" onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setHovered(null); } }}>
    <div className="map-heading"><span><span className="status-dot" /> PARTS MOVEMENT MAP</span><span className="map-hint">Hover or tap a location to explore</span></div>

          <div ref={scene} className="logistics-scene" data-testid="logistics-scene" onClick={() => setSelected(null)}>
            <div className="scene-aura" />
            <svg className="connected-road" viewBox={`0 0 1000 ${geometry.height}`} preserveAspectRatio="none" role="img" aria-label="Illuminated logistics loop road with one IDS delivery truck">
              <defs>
                <path ref={roadPath} id="delivery-path" d={geometry.loop}/>
                <path id="road-network" d={`${geometry.loop} ${geometry.branchPaths}`}/>
              </defs>
              <g transform={`translate(0 ${n(geometry.backY + geometry.slab + 3)}) scale(1 ${TILT})`}><use href="#road-network" className="road-shadow" strokeWidth={n(geometry.width + 4)}/></g>
              <g transform={`translate(0 ${n(geometry.backY + geometry.slab)}) scale(1 ${TILT})`}><use href="#road-network" className="road-slab" strokeWidth={n(geometry.width)}/></g>
              <g transform={`translate(0 ${n(geometry.backY + geometry.slab / 2)}) scale(1 ${TILT})`}><use href="#road-network" className="road-slab" strokeWidth={n(geometry.width)}/></g>
              <g transform={`translate(0 ${n(geometry.backY)}) scale(1 ${TILT})`} data-testid="road-ground">
                <use href="#road-network" className="road-edge-glow" strokeWidth={n(geometry.width + 2)}/>
                <use href="#road-network" className="road-edge" strokeWidth={n(geometry.width)}/>
                <use href="#road-network" className="road-asphalt" strokeWidth={n(geometry.width - 4.5)}/>
                <use href="#delivery-path" className="road-lane" strokeWidth="1.6"/>
                <path d={geometry.branchLanes} className="road-lane" strokeWidth="1.6"/>
                {geometry.chevrons.map(({ x, y, reverse }) => <g key={`${reverse}-${x}`} className="road-chevron" transform={`translate(${n(x)} ${n(y)}) scale(${reverse ? -1 : 1} 1) scale(${n(geometry.width / 25.5)})`}>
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
              <g ref={truck} className="delivery-truck" data-testid="delivery-truck" transform={`translate(${n(geometry.start.x)} ${n(geometry.start.y)})`} data-heading="0" role="button" tabIndex={0} aria-label={ready ? (paused ? 'Play truck animation' : 'Pause truck animation') : 'IDS delivery truck'} onClick={e => { e.stopPropagation(); setPaused(!paused); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPaused(!paused); } }}>
                <title>{paused ? 'Select truck to resume movement' : 'Select truck to pause movement'}</title>
                <g transform={`scale(${n(geometry.truckScale)})`}>
                  {truckViews.map(({ url, w, h, drop }, index) => <image key={url} href={url} x={-w / 2} y={drop - h} width={w} height={h} visibility={index === 0 ? 'visible' : 'hidden'}/>)}
                </g>
              </g>
            </svg>
          </div>
        <div className="map-footer"><span><Truck size={13}/> Illustrative movement <span className="footer-divider"/> Fixed map view</span></div>
  </section>;
}
