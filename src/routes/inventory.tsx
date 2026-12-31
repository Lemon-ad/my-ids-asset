import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';
import { Fragment } from 'react';
import { Box, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { categories } from '@/components/component-summary';
import { inventoryRows, parts, searchParts, stock, stockTotals } from '@/components/dashboard-data';
export const Route = createFileRoute('/inventory')({
  validateSearch: z.object({ status: z.string().optional(), location: z.string().optional(), category: z.string().optional(), q: z.string().optional(), part: z.string().optional() }),
  head: () => ({meta:[{title:'My Inventory — IDS Beyond Media'},{name:'description',content:'All locations, client site and warehouse stock, searchable by category and individual component.'},{property:'og:title',content:'My Inventory — IDS Beyond Media'},{property:'og:description',content:'Search every location and open any category to see the exact components in stock.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: Inventory,
});
const count = (value: number) => value.toLocaleString('en-US');
function Inventory() {
  const { status, location, category, q, part } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const site = location === 'warehouse' ? 'warehouse' : location === 'all' ? 'all' : 'client';
  const available = status === 'available';
  const place = site === 'client' ? {} : { location: site };
  const filter = available ? { status: 'available' } : {};
  const text = q ? { q } : {};
  const open = category ? { category } : {};
  const query = q?.trim() ?? '';
  const visibleParts = searchParts(parts, query);
  const totals = stockTotals(parts, site);
  const tableTotals = stockTotals(visibleParts, site);
  const locationName = site === 'all' ? 'All Location' : site === 'warehouse' ? 'Warehouse' : 'Client Site';
  const faultyLabel = site === 'all' ? 'Unavailable' : site === 'warehouse' ? 'Broken' : 'Under repair';
  const totalNote = site === 'all' ? 'Across Client Site and Warehouse' : site === 'warehouse' ? 'Held in the central warehouse' : 'Across your client site';
  const availableNote = site === 'all' ? 'Ready across both locations' : site === 'warehouse' ? 'Ready to dispatch' : 'Ready for installation';
  const setQuery = (value: string) => {
    void navigate({ to: '.', replace: true, resetScroll: false, search: prev => ({ ...prev, q: value || undefined, category: undefined, part: undefined }) });
  };
  return <DashboardFrame title="My Inventory" subtitle="Stock by category and individual component">
    <Link className="back-link" to="/"><ChevronLeft size={15}/> Back to dashboard</Link>
    <nav className="view-tabs" aria-label="Stock location">
      <Link to="/inventory" search={{location:'all', ...filter, ...text}} aria-current={site === 'all' ? 'page' : undefined}>All Location</Link>
      <Link to="/inventory" search={{location:'client', ...filter, ...text}} aria-current={site === 'client' ? 'page' : undefined}>Client Site</Link>
      <Link to="/inventory" search={{location:'warehouse', ...filter, ...text}} aria-current={site === 'warehouse' ? 'page' : undefined}>Warehouse</Link>
    </nav>
    <div className="inventory-overview">
      <Link to="/inventory" search={{...place, ...text, ...open}} className={`glass-card detail-metric ${available ? '' : 'metric-active'}`}><Box/><span>Total Parts<strong>{count(totals.total)}</strong><small>{totalNote}</small></span></Link>
      <Link to="/inventory" search={{...place, ...text, status:'available', ...open}} className={`glass-card detail-metric ${available ? 'metric-active' : ''}`}><CheckCircle2/><span>Parts Available<strong>{count(totals.available)}</strong><small>{availableNote}</small></span></Link>
    </div>
    <section className="glass-card detail-panel">
      <div className="panel-title"><h2><Box size={20}/> {locationName} inventory</h2><span className="detail-note">{query ? `${visibleParts.length} matching component${visibleParts.length === 1 ? '' : 's'}` : site === 'all' ? 'Open a category, then a component to see locations' : 'Select a category to see its components'}</span></div>
      <div className="inventory-search" role="search" aria-label="Inventory search">
        <Search size={17} aria-hidden="true"/>
        <input type="text" role="searchbox" inputMode="search" aria-label="Search inventory" placeholder="Search components, part numbers or categories" autoComplete="off" value={q ?? ''} onChange={event => setQuery(event.target.value)}/>
        {q && <button type="button" aria-label="Clear inventory search" onClick={() => setQuery('')}><X size={16}/></button>}
      </div>
      {visibleParts.length === 0 ? <div className="inventory-empty" role="status">No components match “{query}”.<br/><small>Try a component name, part number or category.</small></div> : <div className={`stock-table ${site === 'all' ? 'with-location' : ''} ${available ? 'show-available' : ''}`} role="table" aria-label={`${locationName} components by category`}>
        <div className="stock-row stock-head" role="row"><span role="columnheader">Component</span>{site === 'all' && <span role="columnheader" className="stock-location">Location</span>}<span role="columnheader">Total</span><span role="columnheader">Available</span><span role="columnheader">{faultyLabel}</span></div>
        {categories.map(c => {
          const items = visibleParts.filter(p => p.category === c.name);
          if (items.length === 0) return null;
          const sums = stockTotals(items, site);
          const expanded = query.length > 0 || category === c.name;
          return <div key={c.name} className="stock-group" role="rowgroup">
            <Link role="row" className={`stock-row stock-category ${expanded ? 'is-open' : ''}`} to="/inventory" search={query ? {...place, ...filter, category:c.name} : {...place, ...filter, ...(expanded ? {} : {category: c.name})}} resetScroll={false} aria-expanded={expanded} aria-label={`${c.name}: ${items.length} components`}><span role="cell">{expanded ? <ChevronDown size={15}/> : <ChevronRight size={15}/>}<i style={{background:c.color}}/><b>{c.name}</b><small>{items.length} component{items.length === 1 ? '' : 's'}</small></span>{site === 'all' && <span role="cell" className="stock-location"/>}<span role="cell">{count(sums.total)}</span><span role="cell">{count(sums.available)}</span><span role="cell">{count(sums.faulty)}</span></Link>
            {expanded && items.map(item => {
              const s = stock(item, site);
              const detailsOpen = part === item.no;
              return <Fragment key={item.no}>
                {site === 'all' ? <Link role="row" className="stock-row stock-part stock-module" to="/inventory" search={{...place, ...filter, ...text, category:c.name, ...(detailsOpen ? {} : {part:item.no})}} resetScroll={false} aria-expanded={detailsOpen} aria-label={`${item.name}: location breakdown`}><span role="cell">{detailsOpen ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}<span><b>{item.name}</b><small>{item.no}</small></span></span><span role="cell" className="stock-location"/><span role="cell">{count(s.total)}</span><span role="cell">{count(s.available)}</span><span role="cell">{count(s.faulty)}</span></Link> : <div role="row" className="stock-row stock-part"><span role="cell"><b>{item.name}</b><small>{item.no}</small></span><span role="cell">{count(s.total)}</span><span role="cell">{count(s.available)}</span><span role="cell">{count(s.faulty)}</span></div>}
                {site === 'all' && detailsOpen && inventoryRows(item, site).map(row => <div key={row.location} role="row" className="stock-row stock-location-detail" aria-label={`${item.name} at ${row.label}`}><span role="cell">↳ <small>{item.no}</small></span><span role="cell" className="stock-location">{row.label}</span><span role="cell">{count(row.total)}</span><span role="cell">{count(row.available)}</span><span role="cell">{count(row.faulty)}</span></div>)}
              </Fragment>;
            })}
          </div>;
        })}
        <div className="stock-row stock-foot" role="row"><span role="cell">{query ? 'Matching components' : 'All components'}</span>{site === 'all' && <span role="cell" className="stock-location">Both locations</span>}<span role="cell">{count(tableTotals.total)}</span><span role="cell">{count(tableTotals.available)}</span><span role="cell">{count(tableTotals.faulty)}</span></div>
      </div>}
      {site === 'client' && <Link className="detail-action" to="/repair-tracking">See what is under repair</Link>}
    </section>
  </DashboardFrame>;
}
