'use client';

import Link from 'next/link';
import { useRef, useState, useTransition } from 'react';
import { saveMyCourses } from '@/app/mi-ciclo/actions';
import { AdminWorksheetLibraryTree, worksheetLibraryCycleLabel } from '@/components/AdminWorksheetLibraryManager';
import { Icon } from '@/components/ui/Icon';
import { SavedSchedule } from '@/components/schedule/SavedSchedule';
import { courseKey, MY_TERM } from '@/lib/myCycle';
import type { Course, Cycle } from '@/lib/types';
import type { WorksheetFile } from '@/lib/worksheetLibrary';
import type { SavedChoice } from '@/lib/schedule/saved';

type Props = {
  accountId: string;
  accountSchedule?: SavedChoice | null;
  courses: Course[];
  cycles: Cycle[];
  savedIds: string[];
  initialCourse?: string;
  library: {
    files: WorksheetFile[];
    selectedCourseIds: string[];
    unlockAllCourses: boolean;
  } | null;
};

function summary(courses: Course[]) {
  const credits = courses.reduce((total, c) => total + (c.credits ?? 0), 0);
  return `${courses.length} curso${courses.length === 1 ? '' : 's'} · ${credits} crédito${credits === 1 ? '' : 's'}`;
}

export function MyCycle({ accountId, accountSchedule, courses, cycles, savedIds, initialCourse, library }: Props) {
  const [editing, setEditing] = useState(!savedIds.length);
  const [draft, setDraft] = useState(savedIds);
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(initialCourse);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const materials = useRef<HTMLElement>(null);
  const groups = cycles.map(cycle => ({
    cycle, items: courses.filter(c => c.cycle_id === cycle.id),
  }));
  const ordered = groups.flatMap(group => group.items);
  const selected = ordered.filter(c => savedIds.includes(c.id));
  const chosen = ordered.filter(c => draft.includes(c.id));
  const active = selected.find(c => c.id === activeId) ?? selected[0];
  const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const search = normalize(query.trim());
  const matches = groups.map(({ cycle, items }) => ({
    cycle, items: items.filter(c => normalize(`${c.code || ''} ${c.name}`).includes(search)),
  })).filter(group => group.items.length);

  function toggleEditor() {
    setDraft(savedIds);
    setQuery('');
    setError('');
    setSaved(false);
    setEditing(!editing);
  }

  function save() {
    setError('');
    startTransition(async () => {
      try {
        const result = await saveMyCourses(accountId, chosen.map(courseKey));
        if (result.error) return setError(result.error);
        const added = draft.filter(id => !savedIds.includes(id));
        setActiveId(added.at(-1) ?? (active && draft.includes(active.id) ? active.id : chosen[0]?.id));
        setEditing(false);
        setSaved(true);
        setQuery('');
      } catch {
        setError('No se pudo confirmar el guardado. Revisa tu conexión y vuelve a intentarlo.');
      }
    });
  }

  return (
    <section>
      <Link className="inline-flex items-center gap-2 text-sm font-bold text-blue-100 hover:text-gold" href="/planchas-administracion">
        <Icon name="arrow-left" className="h-4 w-4" /> Volver a la biblioteca
      </Link>
      <div className="mb-6 mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">MI CICLO <span className="text-gold">{MY_TERM}</span></h1>
          <p className="mt-2 text-sm text-blue-100">{summary(selected)}</p>
        </div>
        <button type="button" aria-expanded={editing} aria-controls="my-course-selection" disabled={pending}
          className="inline-flex w-full items-center justify-between gap-3 rounded-xl bg-white px-4 py-3.5 text-left text-sm font-bold text-ink hover:bg-blue-50 sm:w-auto sm:text-base"
          onClick={toggleEditor}>
          <Icon name="verified" className="h-5 w-5 shrink-0 text-royal" />
          ¿Qué cursos estás llevando?
          <Icon name="chevron-down" className={`h-5 w-5 shrink-0 text-royal ${editing ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <SavedSchedule accountId={accountId} accountSchedule={accountSchedule} compact />

      {editing && <section className="surface-card p-4 sm:p-6" id="my-course-selection">
        <h2 className="text-xl font-black text-ink">Elige tus cursos</h2>
        <p className="mb-4 mt-1 text-sm text-slate-600">Puedes combinar cursos de distintos ciclos. Tu selección no afecta las verificaciones ni usa cupos de descarga.</p>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
          <span aria-live="polite" className="mr-auto w-full text-sm font-bold text-royal sm:w-auto">{summary(chosen)}</span>
          <button type="button" disabled={pending} onClick={toggleEditor} className="min-h-11 rounded-xl bg-blue-50 px-3 text-sm font-bold text-royal hover:bg-blue-100">Cancelar</button>
          <button type="button" disabled={pending} onClick={save} className="btn-primary min-h-11 px-3 text-sm">{pending ? 'Guardando…' : 'Guardar selección'}</button>
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <input type="search" aria-label="Buscar por nombre o código" placeholder="Buscar por nombre o código" value={query}
          onChange={e => setQuery(e.target.value)} className="mt-4 w-full rounded-xl border border-slate-300 p-3 text-ink" />
        <div className="mt-3 max-h-[55dvh] space-y-5 overflow-y-auto overscroll-contain p-1">
          {matches.map(({ cycle, items }) => (
            <fieldset key={cycle.id} disabled={pending}>
              <legend className="mb-2 text-xs font-black uppercase tracking-widest text-royal">{worksheetLibraryCycleLabel(cycle.number)}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {items.map(course => {
                  const checked = draft.includes(course.id);
                  return (
                    <label key={course.id} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-semibold text-ink hover:border-blue-300 ${checked ? 'border-blue-300 bg-blue-50' : 'border-slate-200'}`}>
                      <input type="checkbox" checked={checked} className="h-5 w-5 shrink-0 accent-royal"
                        onChange={() => setDraft(ids => checked ? ids.filter(id => id !== course.id) : [...ids, course.id])} />
                      <span><strong className="mr-1 text-xs font-black text-royal">{course.code}</strong> {course.name}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
          {!matches.length && <p className="text-sm text-slate-600">No encontramos cursos con ese nombre o código.</p>}
        </div>
      </section>}

      {!editing && (
        <>
          {saved && <p role="status" className="mb-4 text-sm font-semibold text-green-200">Selección guardada en tu cuenta.</p>}
          {!selected.length && <p className="panel text-center font-bold text-ink">Aún no has elegido cursos para este ciclo.</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selected.map(course => {
              const current = active.id === course.id;
              return (
                <article key={course.id} className={`surface-card flex flex-col px-5 pb-3 pt-5 ${current ? 'ring-2 ring-gold' : ''}`}>
                  <Link href={`/cursos/${course.id}?desde=mi-ciclo&planchas=${active.id}`} prefetch={false}
                    className="group flex flex-1 items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-black tracking-widest text-royal">{course.code}</p>
                      <h2 className="mt-1 font-extrabold text-ink group-hover:text-royal">{course.name}</h2>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-royal group-hover:bg-royal group-hover:text-white">
                      <Icon name="arrow-right" className="h-5 w-5" />
                    </span>
                  </Link>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
                    <span className="text-sm text-slate-600">{course.credits === null ? '' : `${course.credits} crédito${course.credits === 1 ? '' : 's'}`}</span>
                    <button type="button" aria-pressed={current} aria-controls="my-worksheets" aria-label={`Planchas de ${course.name}`}
                      className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold ${current ? 'bg-royal text-white' : 'bg-blue-50 text-royal hover:bg-blue-100'}`}
                      onClick={() => {
                        setActiveId(course.id);
                        materials.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
                      }}>
                      <Icon name={current ? 'folder-open' : 'folder'} className="h-4 w-4" /> Planchas
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {active && (
            <section id="my-worksheets" ref={materials} className="mt-7 scroll-mt-5">
              <h2 className="mb-3 text-2xl font-black text-white">Mis planchas</h2>
              {library ? (
                <AdminWorksheetLibraryTree key={active.id} readOnly singleCourse
                  courses={[active]} cycles={cycles.filter(c => c.id === active.cycle_id)}
                  files={library.files.filter(file => file.course_id === active.id)}
                  selectedCourseIds={library.selectedCourseIds} unlockAllCourses={library.unlockAllCourses} />
              ) : (
                <p role="alert" className="panel">No se pudieron cargar las planchas. <a href="/mi-ciclo" className="font-bold text-royal underline">Reintentar</a></p>
              )}
            </section>
          )}
        </>
      )}
    </section>
  );
}
