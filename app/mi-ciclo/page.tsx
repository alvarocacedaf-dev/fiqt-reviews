import { redirect } from 'next/navigation';
import { MyCycle } from '@/components/MyCycle';
import { resolveBundledAdminWorksheets } from '@/lib/bundledAdminWorksheets';
import { coursesForTerm, MY_COURSES_KEY } from '@/lib/myCycle';
import { createClient } from '@/lib/supabase/server';
import type { Course, Cycle } from '@/lib/types';
import { getWorksheetLibrary } from '@/lib/worksheetLibrary';
import { restoreAccountSchedule, SCHEDULE_KEY } from '@/lib/schedule/account';

export const dynamic = 'force-dynamic';

export default async function MyCyclePage({ searchParams }: {
  searchParams: Promise<{ planchas?: string }>;
}) {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/registro?next=/mi-ciclo');

  const [terms, catalog, { planchas }] = await Promise.all([
    db.from('cycles').select('id,number,name').order('number'),
    db.from('courses').select('id,cycle_id,code,name,credits').order('code'),
    searchParams,
  ]);
  if (terms.error || catalog.error || !catalog.data?.length || !terms.data?.length) {
    return <p role="alert" className="panel">No se pudo cargar el catálogo. <a className="font-bold text-royal underline" href="/mi-ciclo">Reintentar</a></p>;
  }

  const cycles = terms.data as Cycle[];
  const courses = catalog.data as Course[];
  const saved = coursesForTerm(courses, user.user_metadata?.[MY_COURSES_KEY]);
  const library = saved.length ? await getWorksheetLibrary(user.id, saved.map(c => c.id)) : null;

  return (
    <MyCycle
      key={user.id}
      accountId={user.id}
      accountSchedule={restoreAccountSchedule(user.user_metadata?.[SCHEDULE_KEY])}
      courses={courses}
      cycles={cycles}
      savedIds={saved.map(course => course.id)}
      initialCourse={saved.find(course => course.id === planchas)?.id}
      library={library && !library.error ? {
        files: [...library.files, ...resolveBundledAdminWorksheets(saved)],
        unlockAllCourses: library.unlockAllCourses,
        selectedCourseIds: library.selectedCourseIds,
      } : null}
    />
  );
}
