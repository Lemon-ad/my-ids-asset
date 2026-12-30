import { useEffect, useRef, useState } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Box, CheckCircle2, Home, MapPin, Wrench, Plus, Minus, Maximize, Pause, Play, Truck } from 'lucide-react';
import client from '@/assets/client-site.asset.json';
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
  const truckSvg = useRef<SVGSVGElement>(null);
  useEffect(() => { if (paused) truckSvg.current?.pauseAnimations(); else truckSvg.current?.unpauseAnimations(); }, [paused]);
  useEffect(() => { setReady(true); setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  const active = hovered ?? selected;
  return <section className="map-section" aria-label="Interactive parts movement map" onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setHovered(null); } }}>
    <div className="map-heading"><span><span className="status-dot" /> PARTS MOVEMENT MAP</span><span className="map-hint">Hover or tap a location to explore</span></div>
    <TransformWrapper initialScale={1} minScale={1} maxScale={2.5} wheel={{ step: 0.035 }} panning={{ excluded: ['button'] }} doubleClick={{ disabled: true }}>
      {({ zoomIn, zoomOut, resetTransform }) => <>
        <TransformComponent wrapperClass="map-viewport" contentClass="map-transform">
          <div className="logistics-scene" data-testid="logistics-scene" onClick={() => setSelected(null)}>
            <div className="scene-aura" />
            <img className="road-model" src={road.url} alt="Illuminated road connecting the three locations" draggable={false} />
            <svg ref={truckSvg} className={`truck-layer ${paused ? 'paused' : ''}`} viewBox="0 0 1000 370" aria-label="Illustrative delivery trucks">
              <defs><path id="delivery-path" d="M 442 292 L 644 292 Q 713 292 692 252 L 678 226 Q 653 188 680 179 Q 692 165 646 165 L 347 165 Q 287 165 296 204 Q 306 219 278 245 Q 242 292 318 292 Z" /></defs>
              {[0, 1].map(i => <g key={i} className="delivery-truck"><animateMotion dur="48s" begin={`${i * -24}s`} repeatCount="indefinite"><mpath href="#delivery-path" /></animateMotion><image href={truckRight.url} x="-38" y="-32" width="76" height="37"><animate attributeName="href" values={`${truckRight.url};${truckRight.url};${truckLeft.url};${truckLeft.url};${truckRight.url}`} keyTimes="0;0.25;0.4;0.85;1" calcMode="discrete" dur="48s" begin={`${i * -24}s`} repeatCount="indefinite"/></image></g>)}
            </svg>
            {locations.map(({ id, name, subtitle, asset, Icon, rows }) => <div key={id} className={`location location-${id} ${active === id ? 'is-active' : ''}`}>
              <button className="building-target" aria-label={`Explore ${name}`} aria-expanded={active === id} onMouseEnter={() => setHovered(id)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(id)} onBlur={() => setHovered(null)} onClick={e => { e.stopPropagation(); setHovered(null); setSelected(selected === id ? null : id); }}>
                <span className="location-label"><Icon size={24}/><span><strong>{name}</strong><small>{subtitle}</small></span></span>
                <img src={asset} alt={`${name} building model`} draggable={false} fetchPriority="high" />
              </button>
              <div className="inventory-tooltip" role="status" aria-label={`${name} inventory`} aria-hidden={active !== id}>
                {rows.map(([label, value], i) => <div key={label}>{i === 0 ? <Box size={16}/> : i === 1 ? <CheckCircle2 size={16}/> : <Wrench size={16}/>}<span>{label}</span><strong>{value}</strong></div>)}
              </div>
            </div>)}
          </div>
        </TransformComponent>
        <div className="map-footer"><span><Truck size={13}/> Illustrative movement <span className="footer-divider"/> Scroll to zoom · Drag to pan</span><div className="map-controls">{ready && <button aria-label={paused ? 'Play truck animation' : 'Pause truck animation'} onClick={() => setPaused(!paused)}>{paused ? <Play size={14}/> : <Pause size={14}/>}</button>}<button aria-label="Zoom in" onClick={() => zoomIn(0.15)}><Plus size={15}/></button><button aria-label="Zoom out" onClick={() => zoomOut(0.15)}><Minus size={15}/></button><button aria-label="Reset map view" onClick={() => resetTransform()}><Maximize size={14}/></button></div></div>
      </>}
    </TransformWrapper>
  </section>;
}
