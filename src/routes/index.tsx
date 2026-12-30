import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Home, Box, Wrench, ArrowLeftRight, ChevronRight, MapPin, UserRound, CheckCircle2, Clock3, Truck, Layers3, Bell, CircleHelp, X } from 'lucide-react';
import { PartsMap } from '@/components/parts-map';
import { ComponentSummary, categories } from '@/components/component-summary';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{title: 'IDS Beyond Media — Client Dashboard'}, {name: 'description',content: 'Interactive LED asset inventory, repair tracking and parts movement dashboard.'}, {property:'og:title',content:'IDS Client Dashboard'}, {property:'og:description',content:'Explore LED inventory and contextual parts movement.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}] }),
  component: Dashboard,
});
const activities = [
  { title: 'Repair Completed', description: 'Receiving Card ×4', time: 'Today, 10:24', Icon: CheckCircle2, tone: 'green' },
  { title: 'Parts Transferred', description: 'LED Module ×6 · To site', time: 'Today, 09:17', Icon: Truck, tone: 'blue' },
  { title: 'Sent for Repair', description: 'Power Supply ×2', time: 'Yesterday, 17:40', Icon: Wrench, tone: 'amber' },
  { title: 'Installation Recorded', description: 'LED Module (Leftover) ×20', time: 'Mar 24, 15:30', Icon: Box, tone: 'muted' },
];
function Dashboard() {
  const [dialog, setDialog] = useState<string | null>(null);
  return <div className="dashboard-shell">
    <aside className="sidebar"><div className="brand"><div className="ids-wordmark">IDS<span/></div><p>IDS BEYOND MEDIA</p><small>ASSET MANAGEMENT</small></div>
      <div className="nav-caption">WORKSPACE</div><nav aria-label="Main navigation">{[{name:'Dashboard',Icon:Home},{name:'My Inventory',Icon:Box},{name:'Repair Tracking',Icon:Wrench},{name:'Movement History',Icon:ArrowLeftRight}].map(({name,Icon}) => <button key={name} className={name==='Dashboard' ? 'nav-item active' : 'nav-item'} onClick={() => name==='Dashboard' ? setDialog(null) : setDialog(name)}><Icon size={19}/><span>{name}</span>{name==='Dashboard' && <ChevronRight size={14}/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="system-status"><span className="status-dot"/><span>All systems operational</span></div><button onClick={() => setDialog('Help & Support')}><CircleHelp size={17}/> Help & Support</button><div className="sidebar-account"><span className="avatar">RM</span><div><strong>Riverside Mall</strong><small>Client workspace</small></div></div></div>
    </aside>
    <main className="dashboard-main"><header className="topbar"><div className="breadcrumb">Workspace <ChevronRight size={12}/><span>Client Dashboard</span></div><div className="topbar-right"><span className="preview-badge"><span className="status-dot"/> DEMO PREVIEW</span><button aria-label="Notifications" onClick={() => setDialog('Notifications')}><Bell size={18}/><i/></button></div></header>
      <div className="dashboard-content"><div className="page-heading"><div><div className="eyebrow">YOUR ASSETS, CONNECTED.</div><h1>Client Dashboard</h1><p>LED Asset & Maintenance Overview</p></div><div className="site-selector"><MapPin size={17}/><Select defaultValue="riverside"><SelectTrigger aria-label="Select client site"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="riverside">Riverside Mall (Site A)</SelectItem></SelectContent></Select><span className="vertical-rule"/><button aria-label="Client account" onClick={() => setDialog('Client Account')}><UserRound size={20}/></button></div></div>
      <div className="stats-grid">{[{label:'Total Parts',value:'1,794',note:'Across your client site',Icon:Layers3,tone:'blue'}, {label:'Parts Available',value:'1,482',note:'Ready for installation',Icon:CheckCircle2,tone:'green'}, {label:'Parts Under Repair',value:'312',note:'In good hands',Icon:Wrench,tone:'amber'}].map(({label,value,note,Icon,tone}) => <div key={label} className={`stat-card stat-${tone}`}><div className="stat-icon"><Icon size={34} strokeWidth={1.6}/></div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div><svg viewBox="0 0 180 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 C70 80 82 67 113 48 S151 10 180 15 L180 80 Z"/><path d="M0 80 C70 80 82 67 113 48 S151 10 180 15"/></svg></div>)}</div>
      <PartsMap/>
      <div className="bottom-grid"><section className="glass-card activities-card"><div className="panel-title"><h2><Clock3 size={20}/> Recent Activities</h2><button onClick={() => setDialog('Movement History')}>View All <ChevronRight size={13}/></button></div><div className="activity-list">{activities.map(({title,description,time,Icon,tone}) => <div className={`activity activity-${tone}`} key={title}><span className="timeline-dot"/><span className="activity-icon"><Icon size={20}/></span><div className="activity-description"><strong>{title}</strong><span>{description}</span></div><time>{time}</time></div>)}</div></section><ComponentSummary onDetails={() => setDialog('Component Details')}/></div>
      <footer className="page-footer"><span>IDS Beyond Media <span>·</span> Intelligent asset management</span><span><span className="status-dot"/> Demonstration data</span></footer>
      </div>
    </main>
    <Dialog open={dialog !== null} onOpenChange={open => {if(!open)setDialog(null);}}><DialogContent className="dashboard-dialog"><DialogHeader><DialogTitle>{dialog}</DialogTitle><DialogDescription>Riverside Mall (Site A) · Demonstration workspace</DialogDescription></DialogHeader>
      {(dialog === 'My Inventory' || dialog === 'Component Details') && <><div className="dialog-summary">1,794 <span>total site parts</span></div><div className="inventory-table">{categories.map(c => <div key={c.name}><span><i style={{background:c.color}}/>{c.name}</span><strong>{c.quantity}</strong><span>{Math.round(c.quantity /1794*100)}%</span></div>)}</div></>}
      {dialog === 'Repair Tracking' && <div className="repair-detail"><div><Wrench/><strong>312</strong><span>Under repair</span></div><div><CheckCircle2/><strong>56</strong><span>Completed / In Transit</span></div><p>Select the Repair Centre on the map for its location summary.</p></div>}
      {(dialog === 'Movement History' || dialog === 'Notifications') && <div className="dialog-activities">{activities.map(({title,description,time,Icon}) => <div key={title}><Icon size={20}/><span><strong>{title}</strong><small>{description}</small></span><time>{time}</time></div>)}</div>}
      {dialog === 'Client Account' && <div className="account-detail"><span className="avatar">RM</span><h3>Riverside Mall</h3><p>Site A · Client workspace</p><p>This is a demonstration dashboard. No account sign-in or live inventory source is connected.</p></div>}
      {dialog === 'Help & Support' && <div className="help-detail"><p><strong>Explore your locations</strong><br/>Hover over a building, or tap it on a touch screen, to reveal its inventory. Tap again, tap empty map space, or press Escape to dismiss.</p><p><strong>Explore your components</strong><br/>Hover or tap any donut segment or category to see the quantity and percentage.</p><p><strong>Navigate the map</strong><br/>Scroll or pinch to zoom, drag to pan, and use the reset button to return to the original view. Truck movement can be paused.</p></div>}
    </DialogContent></Dialog>
  </div>;
}
