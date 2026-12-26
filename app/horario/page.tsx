import { SavedSchedule } from '@/components/schedule/SavedSchedule';
import { isSupabaseConfigured } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { restoreAccountSchedule, SCHEDULE_KEY } from '@/lib/schedule/account';

export default async function SchedulePage() {
  const db = isSupabaseConfigured ? await createClient() : null;
  const user = (await db?.auth.getUser())?.data.user;
  return <SavedSchedule key={user?.id} accountId={user?.id} accountSchedule={restoreAccountSchedule(user?.user_metadata?.[SCHEDULE_KEY])} />;
}
