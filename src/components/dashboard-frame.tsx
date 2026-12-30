import { Link } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { Home, Box, Wrench, ArrowLeftRight, ChevronRight, MapPin, UserRound, Bell, CircleHelp } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { activities } from '@/components/dashboard-data';

export function DashboardFrame({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const [dialog, setDialog] = useState<string | null>(null);
  const links = [{name:'Dashboard',to:'/',Icon:Home},{name:'My Inventory',to:'/inventory',Icon:Box},{name:'Repair Tracking',to:'/repair-tracking',Icon:Wrench},{name:'Movement History',to:'/movement-history',Icon:ArrowLeftRight}] as const;
  return <div className="dashboard-shell">
    <aside className="sidebar"><div className="brand"><div className="ids-wordmark">IDS<span/></div><p>IDS BEYOND MEDIA</p><small>ASSET MANAGEMENT</small></div>
      <div className="nav-caption">WORKSPACE</div><nav aria-label="Main navigation">{links.map(({name,to,Icon}) => <Link key={name} to={to} aria-label={name} className={`nav-item ${name === title || (name === 'Dashboard' && title === 'Client Dashboard') ? 'active' : ''}`}><Icon size={19}/><span>{name}</span>{(name === title || (name === 'Dashboard' && title === 'Client Dashboard')) && <ChevronRight size={14}/>}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="system-status"><span className="status-dot"/><span>All systems operational</span></div><button onClick={() => setDialog('Help & Support')}><CircleHelp size={17}/> Help & Support</button><div className="sidebar-account"><span className="avatar">RM</span><div><strong>Riverside Mall</strong><small>Client workspace</small></div></div></div>
    </aside>
    <main className="dashboard-main"><header className="topbar"><div className="breadcrumb">Workspace <ChevronRight size={12}/><span>{title}</span></div><div className="topbar-right"><span className="preview-badge"><span className="status-dot"/> DEMO PREVIEW</span><button aria-label="Notifications" onClick={() => setDialog('Notifications')}><Bell size={18}/><i/></button></div></header>
      <div className="dashboard-content"><div className="page-heading"><div><div className="eyebrow">YOUR ASSETS, CONNECTED.</div><h1>{title}</h1><p>{subtitle}</p></div><div className="site-selector"><MapPin size={17}/><Select defaultValue="riverside"><SelectTrigger aria-label="Select client site"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="riverside">Riverside Mall (Site A)</SelectItem></SelectContent></Select><span className="vertical-rule"/><button aria-label="Client account" onClick={() => setDialog('Client Account')}><UserRound size={20}/></button></div></div>
        {children}
        <footer className="page-footer"><span>IDS Beyond Media <span>·</span> Intelligent asset management</span><span><span className="status-dot"/> Demonstration data</span></footer>
      </div>
    </main>
    <Dialog open={dialog !== null} onOpenChange={open => {if(!open)setDialog(null);}}><DialogContent className="dashboard-dialog"><DialogHeader><DialogTitle>{dialog}</DialogTitle><DialogDescription>Riverside Mall (Site A) · Demonstration workspace</DialogDescription></DialogHeader>
      {dialog === 'Notifications' && <div className="dialog-activities">{activities.map(({title: activityTitle,description,time,Icon}) => <div key={activityTitle}><Icon size={20}/><span><strong>{activityTitle}</strong><small>{description}</small></span><time>{time}</time></div>)}</div>}
      {dialog === 'Client Account' && <div className="account-detail"><span className="avatar">RM</span><h3>Riverside Mall</h3><p>Site A · Client workspace</p><p>This is a demonstration dashboard. No account sign-in or live inventory source is connected.</p></div>}
      {dialog === 'Help & Support' && <div className="help-detail"><p><strong>Explore your locations</strong><br/>Hover over a building, or tap it on a touch screen, to reveal its inventory. Tap again, tap empty map space, or press Escape to dismiss.</p><p><strong>Explore your components</strong><br/>Hover or tap a donut segment to see its quantity and percentage. View Details opens My Inventory.</p><p><strong>Navigate your workspace</strong><br/>Use the summary cards or sidebar to open inventory, repair tracking, or movement history. The map stays fixed and truck movement can be paused.</p></div>}
    </DialogContent></Dialog>
  </div>;
}
