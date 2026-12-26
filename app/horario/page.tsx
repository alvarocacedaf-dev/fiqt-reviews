import { SavedSchedule } from '@/components/schedule/SavedSchedule';
import { isSupabaseConfigured } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';

export default async function SchedulePage() {
  const db = isSupabaseConfigured ? await createClient() : null;
  const accountId = (await db?.auth.getUser())?.data.user?.id;
  return <SavedSchedule accountId={accountId} />;
}
