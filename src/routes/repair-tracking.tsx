import { createFileRoute, Link } from '@tanstack/react-router';
import { Wrench, CheckCircle2, ChevronLeft } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
export const Route = createFileRoute('/repair-tracking')({
  head: () => ({meta:[{title:'Repair Tracking — IDS Beyond Media'},{name:'description',content:'Repair Centre inventory and completed parts in transit.'},{property:'og:title',content:'Repair Tracking — IDS Beyond Media'},{property:'og:description',content:'Review parts under repair and completed repairs.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: RepairTracking,
});
function RepairTracking() {
  return <DashboardFrame title="Repair Tracking" subtitle="Repair Centre · Inspection & repair"><Link className="back-link" to="/"><ChevronLeft size={15}/> Back to dashboard</Link><div className="inventory-overview"><div className="glass-card detail-metric repair-metric"><Wrench/><span>Parts Under Repair<strong>312</strong><small>Inspection and repair in progress</small></span></div><div className="glass-card detail-metric"><CheckCircle2/><span>Completed / In Transit<strong>56</strong><small>Returning to your client site</small></span></div></div><section className="glass-card detail-panel"><div className="panel-title"><h2><Wrench size={20}/> Repair Centre overview</h2></div><p className="detail-intro">These are demonstration inventory totals. Individual repair jobs, progress updates, and delivery dates are not connected yet.</p><Link className="detail-action" to="/movement-history">View movement history</Link></section></DashboardFrame>;
}
