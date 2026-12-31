import { describe, expect, it, vi } from 'vitest';
const signOut = vi.hoisted(()=>vi.fn());
vi.mock('@/integrations/supabase/client',()=>({supabase:{auth:{signOut}}}));
import { logOut, passwordError } from '@/lib/account-actions';
import { QueryClient } from '@tanstack/react-query';
describe('Client account actions',()=>{
 it('rejects short passwords',()=>expect(passwordError('short','short')).toBe('Use at least 8 characters.'));
 it('requires matching passwords',()=>expect(passwordError('long-password','different-password')).toBe('Passwords do not match.'));
 it('accepts matching long passwords',()=>expect(passwordError('long-password','long-password')).toBeNull());
 it('clears cached data before ending the session',async()=>{
 const client=new QueryClient();client.setQueryData(['profile'],{name:'Private client'});
 signOut.mockImplementation(async()=>{expect(client.getQueryData(['profile'])).toBeUndefined();return {error:null};});
 await logOut(client);expect(signOut).toHaveBeenCalled();
 });
 it('reports a failed sign-out',async()=>{signOut.mockResolvedValueOnce({error:new Error('failed')});await expect(logOut(new QueryClient())).rejects.toThrow('failed');});
});
