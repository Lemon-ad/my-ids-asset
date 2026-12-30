import { createFileRoute, Link } from '@tanstack/react-router';
import { z } from 'zod';
import { Box, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { categories } from '@/components/component-summary';
import { parts, stock, stockTotals } from '@/components/dashboard-data';
export const Route = createFileRoute('/inventory')({
  validateSearch: z.object({ status: z.string().optional(), location: z.string().optional(), category: z.string().optional() }),
  head: () => ({meta:[{title:'My Inventory — IDS Beyond Media'},{name:'description',content:'Client site and warehouse stock, by category and by individual component.'},{property:'og:title',content:'My Inventory — IDS Beyond Media'},{property:'og:description',content:'Open any category to see the exact components in stock.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: Inventory,
});
const count = (value: number) => value.toLocaleString('en-US');
function Inventory() {
  const { status, location, category } = Route.useSearch();
  const site = location === 'warehouse' ? 'warehouse' : 'client';
  const available = status === 'available';
  const place = site === 'warehouse' ? { location: 'warehouse' } : {};
  const filter = available ? { status: 'available' } : {};
  const open = category ? { category } : {};
  const totals = stockTotals(parts, site);
  const faultyLabel = site === 'warehouse' ? 'Broken' : 'Under repair';
  return <DashboardFrame title="My Inventory" subtitle="Stock by category and individual component">
    <Link className="back-link" to="/"><ChevronLeft size={15}/> Back to dashboard</Link>
    <nav className="view-tabs" aria-label="Stock location"><Link to="/inventory" search={{...filter}} aria-current={site === 'client' ? 'page' : undefined}>Client Site</Link><Link to="/inventory" search={{location:'warehouse', ...filter}} aria-current={site === 'warehouse' ? 'page' : undefined}>Warehouse</Link></nav>
    <div className="inventory-overview"><Link to="/inventory" search={{...place, ...open}} className={`glass-card detail-metric ${available ? '' : 'metric-active'}`}><Box/><span>Total Parts<strong>{count(totals.total)}</strong><small>{site === 'warehouse' ? 'Held in the central warehouse' : 'Across your client site'}</small></span></Link><Link to="/inventory" search={{...place, status:'available', ...open}} className={`glass-card detail-metric ${available ? 'metric-active' : ''}`}><CheckCircle2/><span>Parts Available<strong>{count(totals.available)}</strong><small>{site === 'warehouse' ? 'Ready to dispatch' : 'Ready for installation'}</small></span></Link></div>
    <section className="glass-card detail-panel"><div className="panel-title"><h2><Box size={20}/> {site === 'warehouse' ? 'Warehouse' : 'Client Site'} inventory</h2><span className="detail-note">Select a category to see its components</span></div>
      <div className={`stock-table ${available ? 'show-available' : ''}`} role="table" aria-label={`${site === 'warehouse' ? 'Warehouse' : 'Client Site'} components by category`}>
        <div className="stock-row stock-head" role="row"><span role="columnheader">Component</span><span role="columnheader">Total</span><span role="columnheader">Available</span><span role="columnheader">{faultyLabel}</span></div>
        {categories.map(c => { const items = parts.filter(p => p.category === c.name); const sums = stockTotals(items, site); const expanded = category === c.name;
          return <div key={c.name} className="stock-group" role="rowgroup">
            <Link role="row" className={`stock-row stock-category ${expanded ? 'is-open' : ''}`} to="/inventory" search={{...place, ...filter, ...(expanded ? {} : {category: c.name})}} resetScroll={false} aria-expanded={expanded} aria-label={`${c.name}: ${items.length} components`}><span role="cell">{expanded ? <ChevronDown size={15}/> : <ChevronRight size={15}/>}<i style={{background:c.color}}/><b>{c.name}</b><small>{items.length} components</small></span><span role="cell">{count(sums.total)}</span><span role="cell">{count(sums.available)}</span><span role="cell">{count(sums.faulty)}</span></Link>
            {expanded && items.map(item => { const s = stock(item, site); return <div key={item.no} role="row" className="stock-row stock-part"><span role="cell"><b>{item.name}</b><small>{item.no}</small></span><span role="cell">{count(s.total)}</span><span role="cell">{count(s.available)}</span><span role="cell">{count(s.faulty)}</span></div>; })}
          </div>; })}
        <div className="stock-row stock-foot" role="row"><span role="cell">All components</span><span role="cell">{count(totals.total)}</span><span role="cell">{count(totals.available)}</span><span role="cell">{count(totals.faulty)}</span></div>
      </div>
      {site === 'client' && <Link className="detail-action" to="/repair-tracking">See what is under repair</Link>}
    </section>
  </DashboardFrame>;
}
