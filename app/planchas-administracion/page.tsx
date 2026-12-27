import { getWorksheetLibrary } from '@/lib/worksheetLibrary';
import { AdminWorksheetLibraryTree } from '@/components/AdminWorksheetLibraryManager';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { resolveBundledAdminWorksheets } from '@/lib/bundledAdminWorksheets';

export const dynamic = 'force-dynamic';

type Cycle = {
  id: number;
  number: number;
  name: string;
};

type Course = {
  id: string;
  code: string | null;
  name: string;
  cycle_id: number | null;
};

export default async function PublicAdminWorksheetsPage({ searchParams }: {
  searchParams: Promise<{ curso?: string | string[]; ciclo?: string | string[] }>;
}) {
  const authDb = await createClient();
  const { data: { user } } = await authDb.auth.getUser();
  if (!user) redirect('/login?next=/planchas-administracion');

  const db = createAdminClient();
  const [
    { data: rawCycles, error: cyclesError },
    { data: rawCourses, error: coursesError },
    library,
  ] = await Promise.all([
    db.from('cycles').select('id,number,name').gte('number', 1).lte('number', 12).order('number'),
    db.from('courses').select('id,code,name,cycle_id').order('cycle_id').order('code'),
    getWorksheetLibrary(user.id),
  ]);

  const cycles = (rawCycles ?? []) as Cycle[];
  const courses = (rawCourses ?? []) as Course[];
  const { curso, ciclo } = await searchParams;
  const initialCourse = typeof curso === 'string'
    ? courses.find(course => course.code === curso.toUpperCase()) : undefined;
  const initialCycleId = initialCourse?.cycle_id ?? cycles.find(cycle => String(cycle.number) === ciclo)?.id;
  const files = [...library.files, ...resolveBundledAdminWorksheets(courses)];
  const loadError = cyclesError || coursesError || library.error;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <header className="panel">
        <p className="text-sm font-black uppercase tracking-[0.2em] text-royal">Biblioteca de planchas</p>
        <h1 className="mt-2 text-3xl font-black text-ink">Planchas de la Administración</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">
          Consulta el material disponible organizado por ciclo, curso y tipo de evaluación. Esta biblioteca
          se actualiza automáticamente cuando la administración incorpora nuevas planchas.
        </p>
      </header>

      {loadError ? (
        <section className="panel">
          <p className="font-black text-red-800">No se pudo cargar la biblioteca en este momento.</p>
          <p className="mt-2 text-sm text-slate-600">Inténtalo nuevamente dentro de unos minutos.</p>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="px-1">
            <h2 className="text-2xl font-black text-white">Carpetas de cursos</h2>
            <p className="mt-1 text-sm text-blue-100">
              {cycles.length} ciclos · {courses.length} cursos · {files.length} archivo{files.length === 1 ? '' : 's'}
            </p>
          </div>

          <AdminWorksheetLibraryTree
            key={initialCourse?.id ?? initialCycleId ?? 'all'}
            initialCourseId={initialCourse?.id}
            initialCycleId={initialCycleId}
            courses={courses}
            cycles={cycles}
            files={files}
            readOnly
            selectableCourseLimit={library.selectionLimit}
            selectedCourseIds={library.selectedCourseIds}
            unlockAllCourses={library.unlockAllCourses}
          />
        </section>
      )}
    </main>
  );
}
