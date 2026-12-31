import { supabase } from '@/integrations/supabase/client';
import type { QueryClient } from '@tanstack/react-query';
export async function logOut(queryClient: QueryClient) {
  await queryClient.cancelQueries();
  queryClient.clear();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
export function passwordError(password: string, confirmation: string) {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (password !== confirmation) return 'Passwords do not match.';
  return null;
}
