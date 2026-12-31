import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { z } from 'zod';
import { Wrench, CheckCircle2, ChevronRight, ChevronDown, XCircle, Truck, Search, X } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { inTransitUnits, isOpenRepair, partName, repairs, repairTotals, searchRepairs, type Repair, type RepairResult } from '@/components/dashboard-data';
export const Route = createFileRoute('/_authenticated/repair-tracking')({
  validateSearch: z.object({ view: z.string().optional(), status: z.string().optional(), q: z.string().optional() }),
  head: () => ({meta:[{title:'Repair Tracking — IDS Beyond Media'},{name:'description',content:'Every repair by Repair ID and batch: what is still under repair, what was repaired, what could not be repaired, and when.'},{property:'og:title',content:'Repair Tracking — IDS Beyond Media'},{property:'og:description',content:'Track each repair by Repair ID and batch, with sent and completion dates.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: RepairTracking,
});
const views = [['open', 'Under repair'], ['history', 'Repair history'], ['all', 'All repairs']] as const;
const statuses: { key: string; label: string; result: RepairResult | null }[] = [
  { key: '', label: 'All results', result: null },
  { key: 'in-repair', label: 'Under repair', result: 'Under Repair' },
  { key: 'repaired', label: 'Repair completed', result: 'Repair Completed' },
  { key: 'lost', label: 'Not repairable', result: 'Not Repairable' },
];
const tone = (result: RepairResult) => result === 'Repair Completed' ? 'repaired' : result === 'Not Repairable' ? 'lost' : 'open';
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
// Earliest and latest sent date of a repair, and the latest date a batch was completed or declared not repairable.
function repairDates(c: Repair) {
  const sent = c.batches.map(r => r.sent).sort();
  const closed = c.batches.flatMap(r => r.closed ? [r.closed] : []).sort();
  const first = sent[0] ?? '', last = sent.at(-1) ?? '';
  return { sent: first === last ? day(first) : `${day(first)} – ${day(last)}`, closed: closed.length ? day(closed.at(-1) ?? '') : '—' };
}
function RepairTracking() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [expanded, setExpanded] = useState<string[]>([]);
  const view = search.view === 'history' || search.view === 'all' ? search.view : 'open';
  const status = statuses.find(s => s.key === search.status) ?? statuses[0];
  const q = search.q ?? '';
  const params = (nextView: string, nextStatus: string) => ({ ...(nextView === 'open' ? {} : { view: nextView }), ...(nextStatus ? { status: nextStatus } : {}), ...(q ? { q } : {}) });
  const shown = searchRepairs(repairs, q)
    .filter(c => view === 'all' || (view === 'open') === isOpenRepair(c))
    .filter(c => !status?.result || c.batches.some(r => r.result === status.result));
  const all = repairTotals(repairs);
  const totals = repairTotals(shown);
  const openCount = repairs.filter(isOpenRepair).length;
  const cards = [
    { label: 'Parts Under Repair', value: all.underRepair, note: `${openCount} open repairs`, Icon: Wrench, tone: 'open', search: params('open', ''), active: view === 'open' && !status?.key },
    { label: 'Repair Completed', value: all.completed, note: 'Back in usable stock', Icon: CheckCircle2, tone: 'repaired', search: params('all', 'repaired'), active: status?.key === 'repaired' },
    { label: 'Not Repairable', value: all.notRepairable, note: 'Written off, not usable', Icon: XCircle, tone: 'lost', search: params('all', 'lost'), active: status?.key === 'lost' },
    { label: 'Completed / In Transit', value: inTransitUnits(repairs), note: 'Returning to your client site', Icon: Truck, tone: 'transit', search: params('history', ''), active: view === 'history' && !status?.key },
  ];
  const toggle = (id: string) => setExpanded(list => list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
  return <DashboardFrame title="Repair Tracking" subtitle="Repair Centre · Inspection & repair">
    <div className="inventory-overview repair-overview">{cards.map(({ label, value, note, Icon, tone: cardTone, search: to, active }) =>
      <Link key={label} to="/repair-tracking" search={to} resetScroll={false} className={`glass-card detail-metric metric-${cardTone} ${active ? 'metric-active' : ''}`}><Icon/><span>{label}<strong>{value}</strong><small>{note}</small></span></Link>)}</div>
    <nav className="view-tabs" aria-label="Repair lists">{views.map(([key, label]) => <Link key={key} to="/repair-tracking" search={params(key, status?.key ?? '')} activeOptions={{ exact: true }} resetScroll={false} aria-current={view === key ? 'page' : undefined}>{label}</Link>)}</nav>
    <section className="glass-card detail-panel"><div className="panel-title"><h2><Wrench size={20}/> {views.find(v => v[0] === view)?.[1]}</h2><span className="detail-note">Select a Repair ID to see its components, batches, results and dates</span></div>
      <div className="case-tools">
        <label className="case-search"><Search size={15}/><input type="text" role="searchbox" inputMode="search" autoComplete="off" aria-label="Search repairs" placeholder="Part, date, Repair ID, Batch ID, Module ID or module code" value={q} onChange={e => { void navigate({ to: '.', search: prev => ({ ...prev, q: e.target.value || undefined }), replace: true, resetScroll: false }); }}/>{q && <button type="button" aria-label="Clear repair search" onClick={() => { void navigate({ to: '.', search: prev => ({ ...prev, q: undefined }), replace: true, resetScroll: false }); }}><X size={15}/></button>}</label>
        <div className="case-filters" role="group" aria-label="Filter by result">{statuses.map(s => <Link key={s.key} to="/repair-tracking" search={params(view, s.key)} resetScroll={false} className={`chip chip-${s.result ? tone(s.result) : 'all'}`} aria-current={status?.key === s.key ? 'true' : undefined}>{s.label}</Link>)}</div>
      </div>
      <p className="search-help">Dates sent or completed: 2025-12-29, 29/12/2025 or Dec 29 2025. All IDs and module codes shown are sample data.</p>
      <div className="case-table">
        <div className="case-row case-head" aria-hidden="true"><span>Repair ID</span><span>Received</span><span>Under repair</span><span>Repair completed</span><span>Not repairable</span><span>Progress</span><span>Sent to repair</span><span>Completed / not repairable</span></div>
        {shown.length === 0 && <p className="case-empty">No repairs match this search and filter.</p>}
        {shown.map(c => { const t = repairTotals([c]); const dates = repairDates(c); const isOpen = q.trim().length > 0 || expanded.includes(c.id); const closedShare = Math.round((t.completed + t.notRepairable) / t.received * 100);
          const names = [...new Set(c.batches.map(b => partName(b.part)))];
          return <article key={c.id} className={`case ${isOpen ? 'is-open' : ''}`}>
            <button type="button" className="case-row" aria-expanded={isOpen} aria-controls={`records-${c.id}`} aria-label={`Repair ID ${c.id}, ${names.join(', ')}: ${t.received} received, ${t.underRepair} under repair, ${t.completed} repair completed, ${t.notRepairable} not repairable`} onClick={() => toggle(c.id)}>
              <span className="case-name">{isOpen ? <ChevronDown size={15}/> : <ChevronRight size={15}/>}<span><b>{c.id}</b><small>{names.length === 1 ? names[0] : `${names.length} components · ${names.join(', ')}`}</small></span></span>
              <span data-label="Received" className="case-number">{t.received}</span>
              <span data-label="Under repair" className={`case-number number-open ${t.underRepair ? '' : 'is-zero'}`}>{t.underRepair}</span>
              <span data-label="Repair completed" className={`case-number number-repaired ${t.completed ? '' : 'is-zero'}`}>{t.completed}</span>
              <span data-label="Not repairable" className={`case-number number-lost ${t.notRepairable ? '' : 'is-zero'}`}>{t.notRepairable}</span>
              <span className="case-progress"><span className="case-bar"><i className="bar-repaired" style={{ flexGrow: t.completed }}/><i className="bar-lost" style={{ flexGrow: t.notRepairable }}/><i className="bar-open" style={{ flexGrow: t.underRepair }}/></span><small>{closedShare}% closed</small></span>
              <span data-label="Sent to repair" className="case-date">{dates.sent}</span>
              <span data-label="Completed / not repairable" className="case-date">{dates.closed}{t.underRepair > 0 && <small>{t.underRepair} still under repair</small>}</span>
            </button>
            {isOpen && <div className="case-records" id={`records-${c.id}`}>
              <p>Repair ID <b>{c.id}</b> · {c.job} · {names.length} {names.length === 1 ? 'component' : 'components'}, {c.batches.length} {c.batches.length === 1 ? 'batch' : 'batches'}</p>
              <table aria-label={`Batches of Repair ID ${c.id}`}><thead><tr><th scope="col">Batch ID</th><th scope="col">Component</th><th scope="col">Qty</th><th scope="col">Sent to repair</th><th scope="col">Completed / not repairable</th><th scope="col">Result</th><th scope="col">Module IDs</th></tr></thead>
                <tbody>{c.batches.map(r => <tr key={r.id}><td>{r.id}</td><td className="batch-part">{partName(r.part)}<small>{r.part} · {r.fault}</small></td><td>{r.quantity}</td><td>{day(r.sent)}</td><td>{r.closed ? day(r.closed) : '—'}</td><td><em className={`chip chip-${tone(r.result)}`}>{r.result}</em><small>{r.note}</small></td><td><details className="module-identifiers" open={q.trim() ? true : undefined}><summary>{r.quantity} Module IDs{r.units.some(u => u.code) ? ' & module codes' : ''}</summary><div className="identifier-list">{r.units.map(u => <span key={u.id}>Module ID: <b>{u.id}</b>{u.code && <> · Module code: <b>{u.code}</b></>}</span>)}</div></details></td></tr>)}</tbody>
                <tfoot><tr><td>Total</td><td/><td>{t.received}</td><td colSpan={4}>{t.underRepair} under repair · {t.completed} repair completed · {t.notRepairable} not repairable</td></tr></tfoot>
              </table>
            </div>}
          </article>; })}
        {shown.length > 0 && <div className="case-row case-foot"><span>{shown.length} {shown.length === 1 ? 'repair' : 'repairs'} shown</span><span className="case-number" data-label="Received">{totals.received}</span><span className="case-number number-open" data-label="Under repair">{totals.underRepair}</span><span className="case-number number-repaired" data-label="Repair completed">{totals.completed}</span><span className="case-number number-lost" data-label="Not repairable">{totals.notRepairable}</span><span/><span/><span/></div>}
      </div>
      <Link className="detail-action" to="/movement-history">View movement history</Link>
    </section>
  </DashboardFrame>;
}
