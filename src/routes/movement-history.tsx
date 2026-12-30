import { createFileRoute, Link } from '@tanstack/react-router';
import { Clock3, ChevronLeft } from 'lucide-react';
import { DashboardFrame } from '@/components/dashboard-frame';
import { activities } from '@/components/dashboard-data';
export const Route = createFileRoute('/movement-history')({
  head: () => ({meta:[{title:'Movement History — IDS Beyond Media'},{name:'description',content:'Client site parts transfers, installations, and repair activity.'},{property:'og:title',content:'Movement History — IDS Beyond Media'},{property:'og:description',content:'Review recent parts movements and repair events.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: MovementHistory,
});
function MovementHistory() {
  return <DashboardFrame title="Movement History" subtitle="Parts transfers, repairs & installation activity"><Link className="back-link" to="/"><ChevronLeft size={15}/> Back to dashboard</Link><section className="glass-card detail-panel"><div className="panel-title"><h2><Clock3 size={20}/> All recorded activities</h2><span className="detail-note">4 demonstration events</span></div><div className="history-list">{activities.map(({title,description,time,Icon,tone}) => <div className={`activity activity-${tone}`} key={title}><span className="timeline-dot"/><span className="activity-icon"><Icon size={20}/></span><div className="activity-description"><strong>{title}</strong><span>{description}</span></div><time>{time}</time></div>)}</div><p className="detail-intro">Showing all events available in this demonstration workspace.</p></section></DashboardFrame>;
}
