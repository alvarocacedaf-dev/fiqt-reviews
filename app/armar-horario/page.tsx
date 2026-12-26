import scheduleData from '@/data/schedule-2026-2.json';
import { ScheduleBuilderPage } from '@/components/schedule/ScheduleBuilderPage';
import type { CourseSection } from '@/lib/schedule/types';
import { isSupabaseConfigured } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { restoreAccountSchedule, SCHEDULE_KEY } from '@/lib/schedule/account';

export const metadata = {
  title: 'Armar mi horario | FIQT Reviews',
  description: 'Genera y compara horarios académicos con la carga oficial FIQT 2026-2.',
};

export default async function BuildSchedulePage() {
  const db = isSupabaseConfigured ? await createClient() : null;
  const user = (await db?.auth.getUser())?.data.user;
  const saved = restoreAccountSchedule(user?.user_metadata?.[SCHEDULE_KEY]);
  return <ScheduleBuilderPage key={user?.id} accountId={user?.id} savedScheduleId={saved?.schedule.id} sections={scheduleData.sections as CourseSection[]} />;
}
