import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Clock3, ListChecks, Search, X } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { activityCategories, activityCategory, activityCount, activityLog, activityRoute, activityTime, partName, searchActivities } from '@/components/dashboard-data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
export const Route = createFileRoute('/_authenticated/movement-history')({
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
        <input id="activity-search" type="text" role="searchbox" inputMode="search" placeholder="Activity, part, date, Repair ID, Batch ID, Module ID or module code" autoComplete="off" value={q} onChange={e => { void navigate({ to: '.', search: prev => ({ ...prev, q: e.target.value || undefined }), replace: true, resetScroll: false }); }}/>
        {q && <button type="button" aria-label="Clear activity search" onClick={() => { void navigate({ to: '.', search: prev => ({ ...prev, q: undefined }), replace: true, resetScroll: false }); }}><X size={15}/></button>}
      </div></div>
      <p>Also searches Activity ID and part number. Dates: 2025-12-29, 29/12/2025 or Dec 29 2025. All IDs shown below are sample data.</p>
    </div>
    <section className="glass-card detail-panel"><div className="panel-title"><h2><Clock3 size={20}/> {chosen ? chosen.label : 'All recorded activities'}</h2><span className="detail-note">{shown.length} recorded {shown.length === 1 ? 'activity' : 'activities'}</span></div>
      {shown.length === 0 && <p className="case-empty">No activities match this search and category.</p>}
      <ol className="history-list">{shown.map(a => { const { label, Icon, tone } = activityCategory(a.category); const coded = a.units.some(u => u.code); return <li className={`activity activity-${tone}`} key={a.id}>
        <span className="activity-icon"><Icon size={20}/></span>
        <div className="activity-description"><strong><em className="activity-tag">{label}</em>{a.quantity} × {partName(a.part)}</strong><span>{a.detail}</span><span>Activity ID: {a.id} · Part no. {a.part}</span>
          {a.units.length > 0 && <details className="module-identifiers" open={q.trim() ? true : undefined}>
            <summary>{a.category === 'replaced' ? `${a.units.length} replaced Module IDs` : `${a.units.length} Module IDs${coded ? ' & module codes' : ''}`}</summary>
            <div className="identifier-list">{a.units.map(u => <span key={u.id}>Module ID: <b>{u.id}</b>{u.replacedBy && <> → replaced by <b>{u.replacedBy}</b></>}{u.code && <> · Module code: <b>{u.code}</b></>}</span>)}</div>
          </details>}
        </div>
        <div className="activity-where"><strong>{activityRoute(a)}</strong>{a.repair && <span>Repair ID: {a.repair}</span>}{a.batch && <span>Batch ID: {a.batch}</span>}</div>
        <time dateTime={a.at}>{activityTime(a.at)}</time>
      </li>; })}</ol>
    </section>
  </DashboardFrame>;
}
