import { Link, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { Home, Box, Wrench, ArrowLeftRight, ChevronRight, MapPin, UserRound, CircleHelp, LogOut, KeyRound } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logOut } from '@/lib/account-actions';
import logo from '@/assets/ids-logo.png.asset.json';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

export function DashboardFrame({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const [dialog, setDialog] = useState<string | null>(null);
  const { user } = getRouteApi('/_authenticated').useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const {data: profile} = useQuery({queryKey:['profile',user.id],queryFn:async()=>{const {data,error}=await supabase.from('profiles').select('display_name').eq('id',user.id).single();if(error)throw error;return data;}});
  async function logout(){setBusy(true);setError('');try{await logOut(queryClient);await navigate({to:'/auth',replace:true});}catch{setError('Unable to log out. Please try again.');}finally{setBusy(false);}}
  async function reset(){setBusy(true);setError('');setMessage('');try{if(!user.email)throw new Error();const {error}=await supabase.auth.resetPasswordForEmail(user.email,{redirectTo:`${window.location.origin}/reset-password`});if(error)throw error;setMessage('Password reset link sent. Check your email.');}catch{setError('Unable to send a reset link. Please try again.');}finally{setBusy(false);}}
  const home = title === 'Client Dashboard';
  const links = [{name:'Dashboard',to:'/',Icon:Home},{name:'My Inventory',to:'/inventory',Icon:Box},{name:'Repair Tracking',to:'/repair-tracking',Icon:Wrench},{name:'Movement History',to:'/movement-history',Icon:ArrowLeftRight}] as const;
  return <div className="dashboard-shell">
    <aside className="sidebar"><div className="brand"><img className="brand-logo" src={logo.url} alt="IDS Beyond Media Sdn Bhd" width={574} height={236} draggable={false}/></div>
      <nav aria-label="Main navigation">{links.map(({name,to,Icon}) => <Link key={name} to={to} aria-label={name} className={`nav-item ${name === title || (name === 'Dashboard' && title === 'Client Dashboard') ? 'active' : ''}`}><Icon size={19}/><span>{name}</span></Link>)}</nav>
      <div className="sidebar-bottom"><button onClick={() => setDialog('Help & Support')}><CircleHelp size={17}/> Help & Support</button><div className="sidebar-account"><div><strong>Riverside Mall · Site A</strong><small>Client inventory overview</small></div></div><button onClick={logout} disabled={busy}><LogOut size={17}/> Log out</button>{error && dialog === null && <p role="alert">{error}</p>}</div>
    </aside>
    <main className="dashboard-main">
      {/* Stays in place while the page below it scrolls. */}
      <div className="frame-head">
        <header className="topbar"><nav className="breadcrumb" aria-label="You are here">{home ? <span>Dashboard</span> : <><Link to="/">Dashboard</Link><ChevronRight size={12}/><span>{title}</span></>}</nav></header>
        <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div><div className="site-selector"><MapPin size={17}/><Select defaultValue="riverside"><SelectTrigger aria-label="Select client site"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="riverside">Riverside Mall · Site A</SelectItem></SelectContent></Select><button aria-label="Client account" onClick={() => setDialog('Client Account')}><UserRound size={20}/></button></div></div>
      </div>
      <div className="dashboard-content">
        {children}
      </div>
    </main>
    <Dialog open={dialog !== null} onOpenChange={open => {if(!open)setDialog(null);}}><DialogContent className="dashboard-dialog"><DialogHeader><DialogTitle>{dialog}</DialogTitle><DialogDescription>Riverside Mall · Site A · Demonstration workspace</DialogDescription></DialogHeader>
      {dialog === 'Client Account' && <div className="account-detail"><span className="avatar">RM</span><h3>{profile?.display_name || 'Client account'}</h3><p>{user.email}</p><p>Riverside Mall · Site A · Sample inventory workspace</p><div className="account-actions"><button onClick={reset} disabled={busy}><KeyRound size={17}/> Reset password</button><button onClick={logout} disabled={busy}><LogOut size={17}/> Log out</button></div>{message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}</div>}
      {dialog === 'Help & Support' && <div className="help-detail"><p><strong>Explore your locations</strong><br/>Hover over a building, or tap it on a touch screen, to reveal its inventory. Tap again, tap empty map space, or press Escape to dismiss.</p><p><strong>Explore your components</strong><br/>Hover or tap a donut segment to see its quantity and percentage. View Details opens My Inventory.</p><p><strong>Navigate your workspace</strong><br/>Use the summary cards or sidebar to open inventory, repair tracking, or movement history. The map stays fixed; select the truck to pause or resume it.</p></div>}
    </DialogContent></Dialog>
  </div>;
}
