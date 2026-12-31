import { createFileRoute, Link } from '@tanstack/react-router';
import { z } from 'zod';
import { Clock3, ListChecks } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { activityCategories, activityCategory, activityCount, activityLog, activityRoute, activityTime, partName } from '@/components/dashboard-data';
export const Route = createFileRoute('/movement-history')({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => ({meta:[{title:'Movement History — IDS Beyond Media'},{name:'description',content:'Every recorded activity by category: repairs, replacements, installations, deliveries and stock received.'},{property:'og:title',content:'Movement History — IDS Beyond Media'},{property:'og:description',content:'Review recorded parts movements and repair events by activity category.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: MovementHistory,
});
function MovementHistory() {
  const search = Route.useSearch();
  const chosen = activityCategories.find(c => c.key === search.category);
  const shown = chosen ? activityLog.filter(a => a.category === chosen.key) : activityLog;
  return <DashboardFrame title="Movement History" subtitle="Every recorded parts activity, by category">
    <nav className="activity-cats" aria-label="Activity categories">
      <Link to="/movement-history" search={{}} resetScroll={false} className="glass-card activity-cat activity-all" aria-current={chosen ? undefined : 'true'}><span className="activity-icon"><ListChecks size={20}/></span><span className="activity-cat-text"><strong>All Activities</strong><small>Everything recorded</small></span><b>{activityLog.length}</b></Link>
      {activityCategories.map(({ key, label, about, Icon, tone }) => <Link key={key} to="/movement-history" search={{ category: key }} resetScroll={false} className={`glass-card activity-cat activity-${tone}`} aria-current={chosen?.key === key ? 'true' : undefined}><span className="activity-icon"><Icon size={20}/></span><span className="activity-cat-text"><strong>{label}</strong><small>{about}</small></span><b>{activityCount(key)}</b></Link>)}
    </nav>
    <section className="glass-card detail-panel"><div className="panel-title"><h2><Clock3 size={20}/> {chosen ? chosen.label : 'All recorded activities'}</h2><span className="detail-note">{shown.length} recorded {shown.length === 1 ? 'activity' : 'activities'}</span></div>
      <ol className="history-list">{shown.map(a => { const { label, Icon, tone } = activityCategory(a.category); return <li className={`activity activity-${tone}`} key={a.id}>
        <span className="activity-icon"><Icon size={20}/></span>
        <div className="activity-description"><strong><em className="activity-tag">{label}</em>{a.quantity} × {partName(a.part)}</strong><span>{a.detail}</span></div>
        <div className="activity-where"><strong>{activityRoute(a)}</strong><span>{a.ref ? `Repair case ${a.ref}` : a.part}</span></div>
        <time dateTime={a.at}>{activityTime(a.at)}</time>
      </li>; })}</ol>
    </section>
  </DashboardFrame>;
}
