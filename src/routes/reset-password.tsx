import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { passwordError, logOut } from '@/lib/account-actions';
export const Route = createFileRoute('/reset-password')({
 head:()=>({meta:[{title:'Reset password — IDS Beyond Media'},{name:'description',content:'Set a new My Asset password using your recovery link.'},{property:'og:title',content:'Reset password — IDS Beyond Media'},{property:'og:description',content:'Set a new My Asset password.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}), component:ResetPassword,
});
function ResetPassword(){
 const [ready,setReady]=useState(false);const [password,setPassword]=useState('');const [confirmation,setConfirmation]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 const queryClient=useQueryClient();const navigate=useNavigate();
 useEffect(()=>{
   const recovery=new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery';
   const {data}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY')setReady(true);});
   if(recovery) void supabase.auth.getSession().then(({data})=>{if(data.session)setReady(true);});
   return ()=>data.subscription.unsubscribe();
 },[]);
 async function submit(e:FormEvent){e.preventDefault();const validation=passwordError(password,confirmation);if(validation){setError(validation);return;}setBusy(true);setError('');try{if(!ready)throw new Error('Open the password reset link from your email.');const {error}=await supabase.auth.updateUser({password});if(error)throw error;await logOut(queryClient);await navigate({to:'/auth',replace:true});}catch(e){setError(e instanceof Error?e.message:'Unable to update password.');}finally{setBusy(false);}}
 return <main className="account-page"><section className="account-card"><h1>Reset password</h1>{ready?<><p>Choose a new password. You’ll sign in again after saving it.</p><form className="account-form" onSubmit={submit}><label>New password<input type="password" required autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Confirm new password<input type="password" required autoComplete="new-password" value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label>{error&&<p role="alert">{error}</p>}<button className="account-primary" disabled={busy}>{busy?'Saving…':'Save new password'}</button></form></>:<p>Open the password reset link from your email to set a new password. If it has expired, request another from the sign-in page.</p>}<Link to="/auth">Back to sign in</Link></section></main>;
}
