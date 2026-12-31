import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ChevronRight, CheckCircle2, Clock3, Box, Wrench } from 'lucide-react';
import { PartsMap } from '@/components/parts-map';
import { ComponentSummary } from '@/components/component-summary';
import { DashboardFrame } from '@/components/dashboard-frame';
import { activityCategory, activityLog, activityTime, partName } from '@/components/dashboard-data';
export const Route = createFileRoute('/_authenticated/')({
  head: () => ({ meta: [{title: 'IDS Beyond Media - My Asset'}, {name: 'description',content: 'Track LED modules, repairs and parts movement across your client sites and warehouse.'}, {property:'og:title',content:'IDS Beyond Media - My Asset'}, {property:'og:description',content:'Interactive LED asset inventory, repair tracking and parts movement dashboard.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}] }),
  component: Dashboard,
});
function Dashboard() {
  const navigate = useNavigate();
  return <DashboardFrame title="Client Dashboard" subtitle="LED asset & maintenance overview">
    <div className="stats-grid">{[{label:'Total Parts',value:'1,794',Icon:Box,tone:'blue',to:'/inventory',status:'all'}, {label:'Parts Available',value:'1,482',Icon:CheckCircle2,tone:'green',to:'/inventory',status:'available'}, {label:'Parts Under Repair',value:'312',Icon:Wrench,tone:'amber',to:'/repair-tracking',status:'all'}].map(({label,value,Icon,tone,to,status}) => <Link key={label} to={to === '/repair-tracking' ? '/repair-tracking' : '/inventory'} search={to === '/inventory' ? {status} : {}} aria-label={`${label}: ${value}`} className={`stat-card stat-${tone}`}><div className="stat-icon"><Icon size={26} strokeWidth={1.7}/></div><div><span>{label}</span><strong>{value}</strong></div><svg viewBox="0 0 180 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 C70 80 82 67 113 48 S151 10 180 15 L180 80 Z"/><path d="M0 80 C70 80 82 67 113 48 S151 10 180 15"/></svg></Link>)}</div>
    <PartsMap onOpen={id => void (id === 'repair' ? navigate({to:'/repair-tracking'}) : navigate({to:'/inventory', search: id === 'warehouse' ? {location:'warehouse'} : {}}))}/>
    <div className="bottom-grid"><section className="glass-card activities-card" onClick={() => void navigate({to:'/movement-history'})}><div className="panel-title"><h2><Clock3 size={20}/> Recent Activities</h2><Link to="/movement-history">View All <ChevronRight size={13}/></Link></div><div className="activity-list">{activityLog.slice(0,4).map(a => { const {label,Icon,tone} = activityCategory(a.category); return <Link to="/movement-history" className={`activity activity-${tone}`} key={a.id}><span className="activity-icon"><Icon size={20}/></span><div className="activity-description"><strong>{label}</strong><span>{partName(a.part)} · {a.quantity} units</span></div><time>{activityTime(a.at)}</time></Link>; })}</div></section><ComponentSummary onDetails={category => void navigate({to:'/inventory', search: category ? {category} : {}})}/></div>
  </DashboardFrame>;
}
