import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import logo from '@/assets/ids-logo.png.asset.json';
import { passwordError } from '@/lib/account-actions';
export const Route = createFileRoute('/auth')({
  head: () => ({meta:[{title:'Client sign-in — IDS Beyond Media'},{name:'description',content:'Sign in to My Asset.'},{property:'og:title',content:'Client sign-in — IDS Beyond Media'},{property:'og:description',content:'Sign in to My Asset.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),
  component: Auth,
});
function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState('');
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setMessage(''); setBusy(true);
    try {
      if(mode === 'forgot') {
        const {error} = await supabase.auth.resetPasswordForEmail(email, {redirectTo: `${window.location.origin}/reset-password`});
        if(error) throw error; setMessage('If an account exists for this email, a password reset link has been sent.');
      } else if(mode === 'signup') {
        const validation = passwordError(password, password); if(validation) throw new Error(validation);
        const {data,error} = await supabase.auth.signUp({email,password,options:{data:{display_name:name.trim()},emailRedirectTo:window.location.origin}});
        if(error) throw error;
        if(data.session) await navigate({to:'/'}); else setMessage('Check your email to confirm your account, then sign in.');
      } else {
        const {error} = await supabase.auth.signInWithPassword({email,password}); if(error) throw error;
        await navigate({to:'/',replace:true});
      }
    } catch(e) {setError(e instanceof Error ? e.message : 'Unable to complete this request. Please try again.');} finally {setBusy(false);}
  }
  function change(next: typeof mode){setMode(next);setMessage('');setError('');setPassword('');}
  return <main className="account-page"><section className="account-card"><img src={logo.url} alt="IDS Beyond Media Sdn Bhd" className="account-logo"/><h1>{mode==='signup'?'Create client account':mode==='forgot'?'Reset password':'Client sign-in'}</h1><p>IDS Beyond Media · My Asset</p><form onSubmit={submit} className="account-form">
    {mode==='signup' && <label>Client name<input required maxLength={120} autoComplete="name" value={name} onChange={e=>setName(e.target.value)}/></label>}
    <label>Email<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>
    {mode!=='forgot' && <label>Password<input type="password" required minLength={mode==='signup'?8:undefined} autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/></label>}
    {error && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}
    <button className="account-primary" disabled={busy}>{busy?'Please wait…':mode==='signup'?'Create account':mode==='forgot'?'Send reset link':'Sign in'}</button>
  </form><div className="account-links">{mode==='signin'?<><button onClick={()=>change('forgot')}>Forgot password?</button><button onClick={()=>change('signup')}>Create client account</button></>:<button onClick={()=>change('signin')}>Back to sign in</button>}</div><p className="account-note">Inventory and repair records are sample data. Creating an account does not assign access to a real client site.</p><Link to="/reset-password">Already have a reset link?</Link></section></main>;
}
