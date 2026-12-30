import { createFileRoute, Link } from '@tanstack/react-router';
import { z } from 'zod';
import { Wrench, CheckCircle2, ChevronLeft, History } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { partCategory, partName, quantityOf, repairHistory, underRepair } from '@/components/dashboard-data';
export const Route = createFileRoute('/repair-tracking')({
  validateSearch: z.object({ view: z.string().optional() }),
  head: () => ({meta:[{title:'Repair Tracking — IDS Beyond Media'},{name:'description',content:'Every component currently under repair, and the history of completed repairs.'},{property:'og:title',content:'Repair Tracking — IDS Beyond Media'},{property:'og:description',content:'See exactly which parts are under repair and which repairs are done.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: RepairTracking,
});
function RepairTracking() {
  const { view } = Route.useSearch();
  const history = view === 'history';
  const active = underRepair();
  const done = repairHistory();
  const jobs = history ? done : active;
  const inTransit = quantityOf(done.filter(r => r.delivery === 'In transit to site'));
  return <DashboardFrame title="Repair Tracking" subtitle="Repair Centre · Inspection & repair">
    <Link className="back-link" to="/"><ChevronLeft size={15}/> Back to dashboard</Link>
    <div className="inventory-overview"><Link to="/repair-tracking" className={`glass-card detail-metric repair-metric ${history ? '' : 'metric-active'}`}><Wrench/><span>Parts Under Repair<strong>{quantityOf(active)}</strong><small>{active.length} repair jobs in progress</small></span></Link><Link to="/repair-tracking" search={{view:'history'}} className={`glass-card detail-metric ${history ? 'metric-active' : ''}`}><CheckCircle2/><span>Completed / In Transit<strong>{inTransit}</strong><small>Returning to your client site</small></span></Link></div>
    <nav className="view-tabs" aria-label="Repair lists"><Link to="/repair-tracking" aria-current={history ? undefined : 'page'}>Under repair</Link><Link to="/repair-tracking" search={{view:'history'}} aria-current={history ? 'page' : undefined}>Repair history</Link></nav>
    <section className="glass-card detail-panel"><div className="panel-title"><h2>{history ? <History size={20}/> : <Wrench size={20}/>} {history ? 'Repair history' : 'Currently under repair'}</h2><span className="detail-note">{history ? `${done.length} completed jobs · ${quantityOf(done)} units` : 'A job moves to Repair history once it is completed'}</span></div>
      <div className="job-table" role="table" aria-label={history ? 'Completed repairs' : 'Parts under repair'}>
        <div className="job-row job-head" role="row"><span role="columnheader">Component</span><span role="columnheader">Qty</span><span role="columnheader">Fault</span><span role="columnheader">{history ? 'Delivery' : 'Stage'}</span><span role="columnheader">{history ? 'Completed' : 'Expected back'}</span></div>
        {jobs.map(r => <div className="job-row" role="row" key={r.id}><span role="cell"><b>{partName(r.part)}</b><small>{r.id} · {partCategory(r.part)}</small></span><span role="cell" className="job-quantity">{r.quantity}<small> units</small></span><span role="cell">{r.fault}<small>Received {r.received}</small></span><span role="cell"><em className={`stage stage-${(history ? r.delivery : r.stage).split(' ')[0]?.toLowerCase() ?? ''}`}>{history ? r.delivery : r.stage}</em></span><span role="cell" className="job-date">{r.date}</span></div>)}
      </div>
      <Link className="detail-action" to="/movement-history">View movement history</Link>
    </section>
  </DashboardFrame>;
}
