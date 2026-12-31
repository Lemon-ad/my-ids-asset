import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { z } from 'zod';
import { Wrench, CheckCircle2, ChevronRight, ChevronDown, XCircle, Truck, Search, X } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { caseTotals, inTransitUnits, isOpenCase, partCategory, partName, repairCases, repairUnits, searchRepairCases, type RepairCase, type RepairResult } from '@/components/dashboard-data';
export const Route = createFileRoute('/repair-tracking')({
  validateSearch: z.object({ view: z.string().optional(), status: z.string().optional(), q: z.string().optional() }),
  head: () => ({meta:[{title:'Repair Tracking — IDS Beyond Media'},{name:'description',content:'Every repair case by batch: what is still in repair, what was repaired, what could not be repaired, and when.'},{property:'og:title',content:'Repair Tracking — IDS Beyond Media'},{property:'og:description',content:'Track each repair case by batch, with sent and completion dates.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: RepairTracking,
});
const views = [['open', 'Under repair'], ['history', 'Repair history'], ['all', 'All cases']] as const;
const statuses: { key: string; label: string; result: RepairResult | null }[] = [
  { key: '', label: 'All results', result: null },
  { key: 'in-repair', label: 'In repair', result: 'In Repair' },
  { key: 'repaired', label: 'Repaired', result: 'Repaired' },
  { key: 'lost', label: 'Not repairable', result: 'Not Repairable' },
];
const tone = (result: RepairResult) => result === 'Repaired' ? 'repaired' : result === 'Not Repairable' ? 'lost' : 'open';
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
// Earliest and latest sent date of a case, and the latest date a batch was repaired or declared lost.
function caseDates(c: RepairCase) {
  const sent = c.records.map(r => r.sent).sort();
  const closed = c.records.flatMap(r => r.closed ? [r.closed] : []).sort();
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
  const shown = searchRepairCases(repairCases, q)
    .filter(c => view === 'all' || (view === 'open') === isOpenCase(c))
    .filter(c => !status?.result || c.records.some(r => r.result === status.result));
  const all = caseTotals(repairCases);
  const totals = caseTotals(shown);
  const openCount = repairCases.filter(isOpenCase).length;
  const cards = [
    { label: 'Parts Under Repair', value: all.inRepair, note: `${openCount} open repair cases`, Icon: Wrench, tone: 'open', search: params('open', ''), active: view === 'open' && !status?.key },
    { label: 'Repaired', value: all.repaired, note: 'Back in usable stock', Icon: CheckCircle2, tone: 'repaired', search: params('all', 'repaired'), active: status?.key === 'repaired' },
    { label: 'Not Repairable', value: all.lost, note: 'Written off, not usable', Icon: XCircle, tone: 'lost', search: params('all', 'lost'), active: status?.key === 'lost' },
    { label: 'Completed / In Transit', value: inTransitUnits(repairCases), note: 'Returning to your client site', Icon: Truck, tone: 'transit', search: params('history', ''), active: view === 'history' && !status?.key },
  ];
  const toggle = (id: string) => setExpanded(list => list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
  return <DashboardFrame title="Repair Tracking" subtitle="Repair Centre · Inspection & repair">
    <div className="inventory-overview repair-overview">{cards.map(({ label, value, note, Icon, tone: cardTone, search: to, active }) =>
      <Link key={label} to="/repair-tracking" search={to} resetScroll={false} className={`glass-card detail-metric metric-${cardTone} ${active ? 'metric-active' : ''}`}><Icon/><span>{label}<strong>{value}</strong><small>{note}</small></span></Link>)}</div>
    <nav className="view-tabs" aria-label="Repair lists">{views.map(([key, label]) => <Link key={key} to="/repair-tracking" search={params(key, status?.key ?? '')} resetScroll={false} aria-current={view === key ? 'page' : undefined}>{label}</Link>)}</nav>
    <section className="glass-card detail-panel"><div className="panel-title"><h2><Wrench size={20}/> {views.find(v => v[0] === view)?.[1]}</h2><span className="detail-note">Select a case to see each batch, its result and its dates</span></div>
      <div className="case-tools">
        <label className="case-search"><Search size={15}/><input type="text" role="searchbox" inputMode="search" autoComplete="off" aria-label="Search repair cases" placeholder="Part, module ID / code, date, batch or repair code" value={q} onChange={e => { void navigate({ to: '.', search: prev => ({ ...prev, q: e.target.value || undefined }), replace: true, resetScroll: false }); }}/>{q && <button type="button" aria-label="Clear repair search" onClick={() => { void navigate({ to: '.', search: prev => ({ ...prev, q: undefined }), replace: true, resetScroll: false }); }}><X size={15}/></button>}</label>
        <div className="case-filters" role="group" aria-label="Filter by result">{statuses.map(s => <Link key={s.key} to="/repair-tracking" search={params(view, s.key)} resetScroll={false} className={`chip chip-${s.result ? tone(s.result) : 'all'}`} aria-current={status?.key === s.key ? 'true' : undefined}>{s.label}</Link>)}</div>
      </div>
      <p className="search-help">Search sent or completion dates: 2025-12-29, 29/12/2025 or Dec 29 2025. Module IDs and post-repair codes are sample data.</p>
      <div className="case-table">
        <div className="case-row case-head" aria-hidden="true"><span>Component</span><span>Received</span><span>In repair</span><span>Repaired</span><span>Not repairable</span><span>Progress</span><span>Sent to repair</span><span>Completed / not repairable</span></div>
        {shown.length === 0 && <p className="case-empty">No repair cases match this search and filter.</p>}
        {shown.map(c => { const t = caseTotals([c]); const dates = caseDates(c); const isOpen = q.trim().length > 0 || expanded.includes(c.id); const closedShare = Math.round((t.repaired + t.lost) / t.received * 100);
          return <article key={c.id} className={`case ${isOpen ? 'is-open' : ''}`}>
            <button type="button" className="case-row" aria-expanded={isOpen} aria-controls={`records-${c.id}`} aria-label={`${partName(c.part)}, case ${c.id}: ${t.received} received, ${t.inRepair} in repair, ${t.repaired} repaired, ${t.lost} not repairable`} onClick={() => toggle(c.id)}>
              <span className="case-name">{isOpen ? <ChevronDown size={15}/> : <ChevronRight size={15}/>}<span><b>{partName(c.part)}</b><small>{c.id} · {partCategory(c.part)}</small></span></span>
              <span data-label="Received" className="case-number">{t.received}</span>
              <span data-label="In repair" className={`case-number number-open ${t.inRepair ? '' : 'is-zero'}`}>{t.inRepair}</span>
              <span data-label="Repaired" className={`case-number number-repaired ${t.repaired ? '' : 'is-zero'}`}>{t.repaired}</span>
              <span data-label="Not repairable" className={`case-number number-lost ${t.lost ? '' : 'is-zero'}`}>{t.lost}</span>
              <span className="case-progress"><span className="case-bar"><i className="bar-repaired" style={{ flexGrow: t.repaired }}/><i className="bar-lost" style={{ flexGrow: t.lost }}/><i className="bar-open" style={{ flexGrow: t.inRepair }}/></span><small>{closedShare}% closed</small></span>
              <span data-label="Sent to repair" className="case-date">{dates.sent}</span>
              <span data-label="Completed / not repairable" className="case-date">{dates.closed}{t.inRepair > 0 && <small>{t.inRepair} still in repair</small>}</span>
            </button>
            {isOpen && <div className="case-records" id={`records-${c.id}`}>
              <p>Fault reported: <b>{c.fault}</b> · Part no. {c.part}</p>
              <table aria-label={`Repair records for case ${c.id}`}><thead><tr><th scope="col">Batch</th><th scope="col">Qty</th><th scope="col">Sent to repair</th><th scope="col">Completed / not repairable</th><th scope="col">Result</th><th scope="col">Module / unit identifiers</th></tr></thead>
                <tbody>{c.records.map(r => <tr key={r.batch}><td>{r.batch}</td><td>{r.quantity}</td><td>{day(r.sent)}</td><td>{r.closed ? day(r.closed) : '—'}</td><td><em className={`chip chip-${tone(r.result)}`}>{r.result}</em><small>{r.note}</small></td><td><details className="module-identifiers" open={q.trim() ? true : undefined}><summary>{r.quantity} IDs{r.result === 'Repaired' && c.part.startsWith('LM-') ? ' & module codes' : ''}</summary><div className="identifier-list">{repairUnits(c, r).map(u => <span key={u.id}>ID: <b>{u.id}</b>{u.code && <> · Module code: <b>{u.code}</b></>}</span>)}</div></details></td></tr>)}</tbody>
                <tfoot><tr><td>Total</td><td>{t.received}</td><td colSpan={4}>{t.inRepair} in repair · {t.repaired} repaired · {t.lost} not repairable</td></tr></tfoot>
              </table>
            </div>}
          </article>; })}
        {shown.length > 0 && <div className="case-row case-foot"><span>{shown.length} {shown.length === 1 ? 'case' : 'cases'} shown</span><span className="case-number" data-label="Received">{totals.received}</span><span className="case-number number-open" data-label="In repair">{totals.inRepair}</span><span className="case-number number-repaired" data-label="Repaired">{totals.repaired}</span><span className="case-number number-lost" data-label="Not repairable">{totals.lost}</span><span/><span/><span/></div>}
      </div>
      <Link className="detail-action" to="/movement-history">View movement history</Link>
    </section>
  </DashboardFrame>;
}
