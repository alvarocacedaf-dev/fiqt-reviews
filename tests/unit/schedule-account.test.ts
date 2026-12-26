import { beforeEach, expect, it, vi } from 'vitest';
import { saveAccountSchedule } from '@/app/armar-horario/actions';
import { restoreAccountSchedule, SCHEDULE_KEY } from '@/lib/schedule/account';
import { schedulePreference, SCHEDULE_TERM } from '@/lib/schedule/saved';
import data from '@/data/schedule-2026-2.json';

const { getUser, updateUser } = vi.hoisted(() => ({ getUser: vi.fn(), updateUser: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({ auth: { getUser, updateUser } }) }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

const courses = ['BMA02', 'BEF01', 'QU216'].map(code => data.sections.find(s => s.courseId === code)!);
const choice = { academicTerm: SCHEDULE_TERM, sections: courses.map(c => c.id), locked: [courses[1].id], position: 2 };
beforeEach(() => {
  vi.clearAllMocks();
  getUser.mockResolvedValue({ data: { user: { id: 'a', user_metadata: { mi_ciclo_2026_3: ['BFI04'] } } } });
  updateUser.mockResolvedValue({ error: null });
});

it('guarda una preferencia aislada y reconstruye horas, profesores y secciones fijas desde el catálogo', async () => {
  const payload = { ...choice, blocks: [{ courseName: 'dato externo' }] };
  expect(await saveAccountSchedule('a', payload)).toEqual({ error: null });
  expect(updateUser).toHaveBeenCalledWith({ data: { [SCHEDULE_KEY]: choice } });
  const saved = restoreAccountSchedule(updateUser.mock.calls[0][0].data[SCHEDULE_KEY])!;
  expect(saved.schedule.blocks).toEqual(courses.flatMap(c => c.blocks));
  expect(saved.schedule.lockedSectionIds).toEqual(choice.locked);
  expect(schedulePreference(saved.schedule, saved.position)).toEqual(choice);
});

it('rechaza horarios inválidos sin modificar la cuenta', async () => {
  for (const invalid of [
    { sections: [] }, { sections: ['desconocida'] }, { sections: [...choice.sections, courses[0].id] },
    { locked: ['ajena'] }, { position: 4 }, { academicTerm: '2024-1' },
  ]) {
    expect((await saveAccountSchedule('a', { ...choice, ...invalid })).error).toBeTruthy();
  }
  expect(updateUser).not.toHaveBeenCalled();
});

it('impide importar sobre otra elección o guardar con una sesión distinta', async () => {
  expect((await saveAccountSchedule('b', choice)).error).toBeTruthy();
  getUser.mockResolvedValueOnce({ data: { user: null } });
  expect((await saveAccountSchedule('a', choice)).error).toBeTruthy();
  getUser.mockResolvedValueOnce({ data: { user: { id: 'a', user_metadata: { [SCHEDULE_KEY]: choice } } } });
  expect((await saveAccountSchedule('a', { ...choice, position: 1 }, true)).error).toBeTruthy();
  expect(updateUser).not.toHaveBeenCalled();
});
