import { useEffect, useRef, useState } from 'react';
import { Box, CheckCircle2, Home, MapPin, Wrench, Pause, Play, Truck } from 'lucide-react';
import client from '@/assets/client-site-clean.asset.json';
import warehouse from '@/assets/warehouse.asset.json';
import repair from '@/assets/repair-centre.asset.json';
import road from '@/assets/road-loop.asset.json';
import truckRight from '@/assets/delivery-right.asset.json';
import truckLeft from '@/assets/delivery-left.asset.json';

const locations = [
  { id: 'client', name: 'Client Site', subtitle: 'Installation & on-site stock', asset: client.url, Icon: MapPin, rows: [['Total Parts', '1,794'], ['Parts Available', '1,482'], ['Broken Parts', '312']] },
  { id: 'warehouse', name: 'Warehouse', subtitle: 'Central stock', asset: warehouse.url, Icon: Home, rows: [['Total Parts', '4,626'], ['Parts Available', '4,214'], ['Broken Parts', '412']] },
  { id: 'repair', name: 'Repair Centre', subtitle: 'Inspection & repair', asset: repair.url, Icon: Wrench, rows: [['Under Repair', '312'], ['Completed / In Transit', '56']] },
];

export function PartsMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const roadPath = useRef<SVGPathElement>(null);
  const trucks = useRef<(SVGGElement | null)[]>([]);
  const frontTrucks = useRef<(SVGGElement | null)[]>([]);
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
      trucks.current.forEach((truck, i) => {
        if (!truck) return;
        const distance = ((elapsed.current / 60000 + i / 2) % 1) * length;
        const point = path.getPointAtLength(distance);
        const next = path.getPointAtLength((distance + 2) % length);
        truck.setAttribute('transform', `translate(${point.x} ${point.y})`);
        const foreground = frontTrucks.current[i];
        foreground?.setAttribute('transform', `translate(${point.x} ${point.y})`);
        [truck, foreground].forEach(layer => layer?.querySelector('image')?.setAttribute('href', next.x >= point.x ? truckRight.url : truckLeft.url));
        truck.setAttribute('visibility', point.y <= 110 ? 'visible' : 'hidden');
        foreground?.setAttribute('visibility', point.y > 110 ? 'visible' : 'hidden');
      });
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [ready, paused]);
  useEffect(() => { setReady(true); setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  const active = hovered ?? selected;
  return <section className="map-section" aria-label="Interactive parts movement map" onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setHovered(null); } }}>
    <div className="map-heading"><span><span className="status-dot" /> PARTS MOVEMENT MAP</span><span className="map-hint">Hover or tap a location to explore</span></div>

          <div className="logistics-scene" data-testid="logistics-scene" onClick={() => setSelected(null)}>
            <div className="scene-aura" />
            <svg className="road-track" viewBox="0 0 1000 333" preserveAspectRatio="none" role="img" aria-label="Illuminated road with illustrative delivery trucks">
              <image href={road.url} width="1000" height="333" preserveAspectRatio="none" />
              <defs><path ref={roadPath} id="delivery-path" d="M 240 27 L 750 27 C 820 27 890 52 890 102 C 890 153 940 163 940 213 C 940 260 864 277 800 277 L 220 277 C 125 277 60 252 60 212 C 60 166 120 154 120 103 C 120 51 171 27 240 27 Z" /></defs>
              {[0, 1].map(i => <g key={i} ref={element => { trucks.current[i] = element; }} className="delivery-truck" visibility={i === 0 ? 'visible' : 'hidden'} transform={i === 0 ? 'translate(300 27)' : 'translate(700 277)'}>
                <image href={i === 0 ? truckRight.url : truckLeft.url} x="-50" y="-46" width="100" height="48" />
              </g>)}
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
            <svg className="road-track truck-foreground" viewBox="0 0 1000 333" preserveAspectRatio="none" aria-hidden="true">
              {[0, 1].map(i => <g key={i} ref={element => { frontTrucks.current[i] = element; }} className="delivery-truck-front" visibility={i === 0 ? 'hidden' : 'visible'} transform={i === 0 ? 'translate(300 27)' : 'translate(700 277)'}>
                <image href={i === 0 ? truckRight.url : truckLeft.url} x="-50" y="-46" width="100" height="48" />
              </g>)}
            </svg>
          </div>
        <div className="map-footer"><span><Truck size={13}/> Illustrative movement <span className="footer-divider"/> Fixed map view</span><div className="map-controls">{ready && <button aria-label={paused ? 'Play truck animation' : 'Pause truck animation'} onClick={() => setPaused(!paused)}>{paused ? <Play size={14}/> : <Pause size={14}/>}</button>}</div></div>
  </section>;
}
