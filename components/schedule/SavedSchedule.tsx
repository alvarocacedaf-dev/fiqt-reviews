'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { courseColors } from '@/lib/schedule/presentation';
import { readSavedSchedule, savedScheduleKey, SCHEDULE_TERM, type SavedChoice, type ScheduleSnapshot } from '@/lib/schedule/saved';
import { SCHEDULE_DAYS, type GeneratedSchedule } from '@/lib/schedule/types';
import { GeneratedScheduleList } from './GeneratedScheduleList';
import { SaveScheduleButton } from './SaveScheduleButton';

function WeekPreview({ schedule }: { schedule: GeneratedSchedule }) {
  const colors = courseColors(schedule.blocks);
  const conflicts = new Set(schedule.conflicts.flatMap(c => c.blocks.map(b => b.id)));
  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
      {SCHEDULE_DAYS.map(day => {
        const blocks = schedule.blocks.filter(b => b.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
        return (
          <div key={day} className={blocks.length ? '' : 'hidden lg:block'}>
            <h3 className="mb-2 text-sm font-extrabold text-ink">{day}</h3>
            {!blocks.length && <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">Sin clases</p>}
            <ul className="grid gap-2">
              {blocks.map(block => (
                <li key={block.id} className="rounded-xl border border-l-4 border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-600"
                  style={{ borderLeftColor: colors[block.courseId] }}>
                  <p className="font-bold tabular-nums text-royal">{block.startTime}–{block.endTime}</p>
                  <p className="my-1 break-words text-sm font-extrabold leading-tight text-ink">{block.courseName}</p>
                  <p>{block.courseId} · Sec. {block.section}</p>
                  <p>{block.type}</p>
                  {conflicts.has(block.id) && <p className="mt-1 font-bold text-red-700">Cruce de horario</p>}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function SavedSchedule({ accountId, accountSchedule, compact = false }: {
  accountId?: string;
  accountSchedule?: SavedChoice | null;
  compact?: boolean;
}) {
  const router = useRouter();
  const [notice, setNotice] = useState('');
  const [snapshot, setSnapshot] = useState<ScheduleSnapshot>({ message: 'Buscando tu horario guardado…' });
  useEffect(() => {
    if (!accountSchedule) setSnapshot(readSavedSchedule(accountId));
  }, [accountId, accountSchedule]);
  useEffect(() => {
    const refresh = () => {
      if (!accountSchedule) setSnapshot(readSavedSchedule(accountId));
    };
    function refreshAccount() {
      if (accountId && document.visibilityState === 'visible') router.refresh();
    }
    function onShow(event: PageTransitionEvent) {
      refresh();
      if (event.persisted) refreshAccount();
    }
    function onStorage(event: StorageEvent) {
      if (!event.key || event.key === savedScheduleKey(accountId) || event.key === savedScheduleKey()) {
        refresh();
        refreshAccount();
      }
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', onShow);
    document.addEventListener('visibilitychange', refreshAccount);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', onShow);
      document.removeEventListener('visibilitychange', refreshAccount);
    };
  }, [accountId, accountSchedule, router]);

  const { schedule, position, message } = accountSchedule ?? snapshot;
  const location = accountSchedule ? 'Guardado en tu cuenta' : 'Guardado solo en este navegador';
  if (compact) {
    if (!schedule) return (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-white">
        <div>
          <h2 className="flex items-center gap-2 font-bold"><Icon name="calendar" className="h-5 w-5 text-gold" /> Mi horario</h2>
          <p className="mt-1 text-sm text-blue-100">{message}</p>
        </div>
        <a className="btn-secondary text-sm" href="/armar-horario">Armar mi horario</a>
      </div>
    );
    return (
      <details open className="surface-card group mb-6">
        <summary className="flex cursor-pointer list-none items-center gap-3 p-4 sm:px-5 [&::-webkit-details-marker]:hidden">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-royal"><Icon name="calendar" className="h-5 w-5" /></span>
          <span className="flex-1">
            <span className="block text-lg font-black text-ink">Mi horario{position && ` · Opción ${position}`}</span>
            <span className="block text-xs text-slate-600">{SCHEDULE_TERM} · {location}</span>
          </span>
          <Icon name="chevron-down" className="h-5 w-5 text-royal transition group-open:rotate-180" />
        </summary>
        <div className="border-t border-slate-200 p-4 sm:px-5">
          <WeekPreview schedule={schedule} />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {accountId && !accountSchedule && (
              <SaveScheduleButton accountId={accountId} schedule={schedule} position={position} importLocal onMessage={setNotice} />
            )}
            <a className="btn-primary text-sm" href="/horario">Ver horario completo</a>
            <a className="btn-secondary text-sm" href="/armar-horario">Cambiar horario</a>
          </div>
          {notice && <p role="status" className="mt-3 text-sm font-semibold text-royal">{notice}</p>}
        </div>
      </details>
    );
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-white">
        <p className="text-sm text-blue-100">{SCHEDULE_TERM}{schedule && ` · ${location}`}</p>
        <a href="/armar-horario" className="btn-secondary">Comparar nuevos horarios</a>
      </div>
      {schedule
        ? <GeneratedScheduleList key={schedule.id} accountId={accountId} savedScheduleId={accountSchedule?.schedule.id} schedules={[schedule]} truncated={false} daily savedPosition={position} />
        : <section className="panel"><h1 className="text-2xl font-bold">Mi horario</h1><p role="status" className="mt-3 text-slate-600">{message}</p></section>}
    </div>
  );
}
