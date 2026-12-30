import { useState } from 'react';
import { Box, ChevronRight } from 'lucide-react';
export const categories = [
  { name: 'Display Modules', quantity: 826, color: 'var(--category-display)' },
  { name: 'Power Systems', quantity: 306, color: 'var(--category-power)' },
  { name: 'Control & Signal', quantity: 201, color: 'var(--category-control)' },
  { name: 'Cables & Connectors', quantity: 179, color: 'var(--category-cables)' },
  { name: 'Structural & Other', quantity: 282, color: 'var(--category-other)' },
];
export function ComponentSummary({ onDetails }: { onDetails: (category?: string) => void }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const active = hovered ?? selected;
  const category = active === null ? null : categories[active];
  let offset = 0;
  return <section className="glass-card summary-card" onClick={e => { if (!(e.target as Element).closest('button, [role="button"]')) onDetails(); }}><div className="panel-title"><h2><Box size={21}/> Component Summary <small>· by category</small></h2><button onClick={() => onDetails()}>View Details <ChevronRight size={13}/></button></div>
    <div className="summary-content"><div className="donut-container" onKeyDown={e => { if(e.key === 'Escape') {setSelected(null);setHovered(null);} }}>
      <svg className="donut-chart" viewBox="0 0 200 200" aria-label="Component inventory by category">
        {categories.map((item, i) => { const length = item.quantity / 1794 * 100; const start = offset; offset += length;
          return <circle key={item.name} role="button" tabIndex={0} aria-label={`${item.name}: ${item.quantity} parts, ${Math.round(length)} percent`} aria-pressed={active === i} cx="100" cy="100" r="75" pathLength="100" fill="none" stroke={item.color} strokeWidth={active === i ? 29 : 26} strokeDasharray={`${length} ${100-length}`} strokeDashoffset={-start} transform="rotate(-90 100 100)" className={`donut-segment ${active === i ? 'segment-active' : ''}`} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(i)} onBlur={() => setHovered(null)} onClick={() => {setHovered(null);setSelected(selected === i ? null : i);}} onKeyDown={e => {if(e.key === 'Enter' || e.key === ' ') {e.preventDefault();setSelected(selected === i ? null : i);}}}/>;
        })}
        <text x="100" y="100" textAnchor="middle" className="donut-total">1,794</text><text x="100" y="122" textAnchor="middle" className="donut-caption">Total Parts</text>
      </svg>
      <div className={`chart-tooltip ${category ? 'is-visible' : ''}`} role="status" aria-label="Component category details" aria-hidden={!category}>{category && <><span><i style={{background: category.color}}/>{category.name}</span><strong>{Math.round(category.quantity / 1794 * 100)}% <small>({category.quantity} Parts)</small></strong></>}</div>
    </div><div className="category-legend">{categories.map((item, i) => <button key={item.name} className={active === i ? 'legend-active' : ''} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(i)} onBlur={() => setHovered(null)} aria-label={`Open ${item.name} in My Inventory: ${item.quantity} parts`} onClick={() => onDetails(item.name)}><span><i style={{background: item.color}}/>{item.name}</span><strong>{item.quantity}</strong></button>)}</div></div>
  </section>;
}
