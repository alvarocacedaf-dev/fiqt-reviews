import scheduleData from '@/data/schedule-2026-2.json';
import { ScheduleBuilderPage } from '@/components/schedule/ScheduleBuilderPage';
import type { CourseSection } from '@/lib/schedule/types';
import { isSupabaseConfigured } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Armar mi horario | FIQT Reviews',
  description: 'Genera y compara horarios académicos con la carga oficial FIQT 2026-2.',
};

export default async function BuildSchedulePage() {
  const db = isSupabaseConfigured ? await createClient() : null;
  const accountId = (await db?.auth.getUser())?.data.user?.id;
  return <ScheduleBuilderPage accountId={accountId} sections={scheduleData.sections as CourseSection[]} />;
}
