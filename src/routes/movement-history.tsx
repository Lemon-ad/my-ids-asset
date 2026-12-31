import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Clock3, ListChecks, Search, X } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { activityBatches, activityCategories, activityCategory, activityCount, activityLog, activityRoute, activityTime, partName, searchActivities } from '@/components/dashboard-data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
export const Route = createFileRoute('/movement-history')({
  validateSearch: z.object({ category: z.string().optional(), q: z.string().optional() }),
  head: () => ({meta:[{title:'Movement History — IDS Beyond Media'},{name:'description',content:'Every recorded activity by category: repairs, replacements, installations, deliveries and stock received.'},{property:'og:title',content:'Movement History — IDS Beyond Media'},{property:'og:description',content:'Review recorded parts movements and repair events by activity category.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: MovementHistory,
});
function MovementHistory() {
  const search = Route.useSearch();
  const chosen = activityCategories.find(c => c.key === search.category);
  const navigate = Route.useNavigate();
  const q = search.q ?? '';
  const shown = searchActivities(chosen ? activityLog.filter(a => a.category === chosen.key) : activityLog, q);
  return <DashboardFrame title="Movement History" subtitle="Every recorded parts activity, by category">
    <div className="glass-card activity-tools">
      <div className="activity-dropdown"><label id="activity-category-label">Activity Category</label>
        <Select value={chosen?.key ?? 'all'} onValueChange={value => { void navigate({ to: '.', search: prev => ({ ...prev, category: value === 'all' ? undefined : value }), resetScroll: false }); }}>
          <SelectTrigger aria-labelledby="activity-category-label"><SelectValue>{chosen ? `${chosen.label} (${activityCount(chosen.key)})` : `All Activities (${activityLog.length})`}</SelectValue></SelectTrigger>
          <SelectContent><SelectItem value="all"><ListChecks size={16}/> All Activities ({activityLog.length})</SelectItem>
            {activityCategories.map(({ key, label, Icon }) => <SelectItem key={key} value={key}><Icon size={16}/> {label} ({activityCount(key)})</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="activity-query"><label htmlFor="activity-search">Search activities</label><div className="case-search"><Search size={16}/>
        <input id="activity-search" type="text" role="searchbox" inputMode="search" placeholder="Activity, part, module ID / code, date or repair code" autoComplete="off" value={q} onChange={e => { void navigate({ to: '.', search: prev => ({ ...prev, q: e.target.value || undefined }), replace: true, resetScroll: false }); }}/>
        {q && <button type="button" aria-label="Clear activity search" onClick={() => { void navigate({ to: '.', search: prev => ({ ...prev, q: undefined }), replace: true, resetScroll: false }); }}><X size={15}/></button>}
      </div></div>
      <p>Dates: 2025-12-29, 29/12/2025 or Dec 29 2025. Identifiers shown below are sample data.</p>
    </div>
    <section className="glass-card detail-panel"><div className="panel-title"><h2><Clock3 size={20}/> {chosen ? chosen.label : 'All recorded activities'}</h2><span className="detail-note">{shown.length} recorded {shown.length === 1 ? 'activity' : 'activities'}</span></div>
      {shown.length === 0 && <p className="case-empty">No activities match this search and category.</p>}
      <ol className="history-list">{shown.map(a => { const { label, Icon, tone } = activityCategory(a.category); return <li className={`activity activity-${tone}`} key={a.id}>
        <span className="activity-icon"><Icon size={20}/></span>
        <div className="activity-description"><strong><em className="activity-tag">{label}</em>{a.quantity} × {partName(a.part)}</strong><span>{a.detail}</span><span>Part: {a.part} · Activity: {a.id}</span>
          {activityBatches(a).map(b => <details className="module-identifiers" key={b.batch} open={q.trim() ? true : undefined}><summary>Batch {b.batch} · {b.units.length} module / unit IDs</summary><div className="identifier-list">{b.units.map(u => <span key={u.id}>ID: <b>{u.id}</b>{u.code && <> · Module code: <b>{u.code}</b></>}</span>)}</div></details>)}
        </div>
        <div className="activity-where"><strong>{activityRoute(a)}</strong><span>{a.ref ? `Repair case ${a.ref}` : a.part}</span></div>
        <time dateTime={a.at}>{activityTime(a.at)}</time>
      </li>; })}</ol>
    </section>
  </DashboardFrame>;
}
