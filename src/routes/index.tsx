import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ChevronRight, CheckCircle2, Clock3, Layers3, Wrench } from 'lucide-react';
import { PartsMap } from '@/components/parts-map';
import { ComponentSummary } from '@/components/component-summary';
import { DashboardFrame } from '@/components/dashboard-frame';
import { activities } from '@/components/dashboard-data';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [{title: 'IDS Beyond Media — Client Dashboard'}, {name: 'description',content: 'Interactive LED asset inventory, repair tracking and parts movement dashboard.'}, {property:'og:title',content:'IDS Client Dashboard'}, {property:'og:description',content:'Explore LED inventory and contextual parts movement.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}] }),
  component: Dashboard,
});
function Dashboard() {
  const navigate = useNavigate();
  return <DashboardFrame title="Client Dashboard" subtitle="LED Asset & Maintenance Overview">
    <div className="stats-grid">{[{label:'Total Parts',value:'1,794',note:'Across your client site',Icon:Layers3,tone:'blue',to:'/inventory',status:'all'}, {label:'Parts Available',value:'1,482',note:'Ready for installation',Icon:CheckCircle2,tone:'green',to:'/inventory',status:'available'}, {label:'Parts Under Repair',value:'312',note:'In good hands',Icon:Wrench,tone:'amber',to:'/repair-tracking',status:'all'}].map(({label,value,note,Icon,tone,to,status}) => <Link key={label} to={to === '/repair-tracking' ? '/repair-tracking' : '/inventory'} search={to === '/inventory' ? {status} : {}} aria-label={`${label}: ${value}`} className={`stat-card stat-${tone}`}><div className="stat-icon"><Icon size={30} strokeWidth={1.6}/></div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div><ChevronRight className="stat-arrow" size={14}/><svg viewBox="0 0 180 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 C70 80 82 67 113 48 S151 10 180 15 L180 80 Z"/><path d="M0 80 C70 80 82 67 113 48 S151 10 180 15"/></svg></Link>)}</div>
    <PartsMap/>
    <div className="bottom-grid"><section className="glass-card activities-card"><div className="panel-title"><h2><Clock3 size={20}/> Recent Activities</h2><Link to="/movement-history">View All <ChevronRight size={13}/></Link></div><div className="activity-list">{activities.slice(0,4).map(({title,description,time,Icon,tone}) => <div className={`activity activity-${tone}`} key={title}><span className="timeline-dot"/><span className="activity-icon"><Icon size={20}/></span><div className="activity-description"><strong>{title}</strong><span>{description}</span></div><time>{time}</time></div>)}</div></section><ComponentSummary onDetails={() => void navigate({to:'/inventory'})}/></div>
  </DashboardFrame>;
}
