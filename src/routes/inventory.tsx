import { createFileRoute, Link } from '@tanstack/react-router';
import { z } from 'zod';
import { Box, CheckCircle2, ChevronLeft } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { categories } from '@/components/component-summary';
export const Route = createFileRoute('/inventory')({
  validateSearch: z.object({ status: z.string().optional() }),
  head: () => ({meta:[{title:'My Inventory — IDS Beyond Media'},{name:'description',content:'Client site inventory totals and component category breakdown.'},{property:'og:title',content:'My Inventory — IDS Beyond Media'},{property:'og:description',content:'Explore your client site parts by category.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: Inventory,
});
function Inventory() {
  const { status } = Route.useSearch();
  return <DashboardFrame title="My Inventory" subtitle="Client site stock & component categories">
    <Link className="back-link" to="/"><ChevronLeft size={15}/> Back to dashboard</Link>
    <div className="inventory-overview"><Link to="/inventory" search={{status:'all'}} className={`glass-card detail-metric ${status !== 'available' ? 'metric-active' : ''}`}><Box/><span>Total Parts<strong>1,794</strong><small>Across your client site</small></span></Link><Link to="/inventory" search={{status:'available'}} className={`glass-card detail-metric ${status === 'available' ? 'metric-active' : ''}`}><CheckCircle2/><span>Parts Available<strong>1,482</strong><small>Ready for installation</small></span></Link></div>
    <section className="glass-card detail-panel"><div className="panel-title"><h2><Box size={20}/> Inventory by category</h2><span className="detail-note">Total site stock</span></div><p className="detail-intro">{status === 'available' ? '1,482 parts are available at your client site. The breakdown below shows total stock; category-level availability is not connected.' : 'Your 1,794 site parts, organized by component category.'}</p><table className="parts-table"><thead><tr><th>Component category</th><th>Quantity</th></tr></thead><tbody>{categories.map(c => <tr key={c.name}><td><span><i style={{background:c.color}}/>{c.name}</span></td><td>{c.quantity.toLocaleString('en-US')}</td></tr>)}</tbody><tfoot><tr><td>Total site parts</td><td>1,794</td></tr></tfoot></table></section>
  </DashboardFrame>;
}
