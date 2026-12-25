import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { saveMyCourses } from '@/app/mi-ciclo/actions';
import { MyCycle } from '@/components/MyCycle';
import { coursesForTerm, MY_COURSES_KEY } from '@/lib/myCycle';

const { getUser, updateUser, select } = vi.hoisted(() => ({
  getUser: vi.fn(), updateUser: vi.fn(), select: vi.fn(),
}));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser, updateUser }, from: () => ({ select }) }),
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const cycles = [{ id: 4, number: 4, name: 'Cuarto' }, { id: 22, number: 11, name: 'Electivos' }];
const courses = [
  { id: 'a', code: 'BFI04', name: 'Tópicos Especiales en Física', cycle_id: 4, credits: 3 },
  { id: 'b', code: 'EL101', name: 'Electivo', cycle_id: 22, credits: 4 },
];
const file = {
  id: '1', course_id: 'a', title: 'Final 2026-1', academic_term: '2026-1', exam_type: 'final' as const,
  file_name: 'final.pdf', mime_type: 'application/pdf', file_size: 1234,
  created_at: '2026-07-01', storage_provider: 'r2' as const,
};
const props = { cycles, courses, savedIds: ['a', 'b'], accountId: 'student' };

beforeEach(() => {
  vi.clearAllMocks();
  getUser.mockResolvedValue({ data: { user: { id: 'student' } } });
  updateUser.mockResolvedValue({ error: null });
  select.mockResolvedValue({ data: courses, error: null });
  vi.stubGlobal('requestAnimationFrame', () => 1);
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});

it('guarda y limpia solo la preferencia del periodo para la sesión actual', async () => {
  expect(MY_COURSES_KEY).toBe('mi_ciclo_2026_3');
  await saveMyCourses('student', ['BFI04', 'BFI04', 'EL101']);
  expect(updateUser).toHaveBeenCalledWith({ data: { mi_ciclo_2026_3: ['BFI04', 'EL101'] } });
  await saveMyCourses('student', []);
  expect(updateUser).toHaveBeenLastCalledWith({ data: { mi_ciclo_2026_3: [] } });
  expect(coursesForTerm(courses, ['antiguo', 'BFI04', 'BFI04'])).toEqual([courses[0]]);
  expect(coursesForTerm(courses, null)).toEqual([]);
});

it('rechaza cuentas distintas, catálogos inválidos y sesiones cerradas', async () => {
  expect((await saveMyCourses('other', ['BFI04'])).error).toBeTruthy();
  expect((await saveMyCourses('student', ['fuera-del-catálogo'])).error).toBeTruthy();
  getUser.mockResolvedValue({ data: { user: null } });
  expect((await saveMyCourses('student', [])).error).toBeTruthy();
  expect(updateUser).not.toHaveBeenCalled();
});

it('permite mezclar ciclos y conserva la selección si falla el guardado', async () => {
  updateUser.mockResolvedValue({ error: { message: 'offline' } });
  render(<MyCycle {...props} savedIds={[]} library={null} />);
  const input = screen.getByRole('searchbox');
  fireEvent.change(input, { target: { value: 'topicos' } });
  fireEvent.click(screen.getByRole('checkbox', { name: /BFI04/ }));
  fireEvent.change(input, { target: { value: 'EL101' } });
  fireEvent.click(screen.getByRole('checkbox', { name: /Electivo/ }));
  expect(screen.getByText('2 cursos · 7 créditos')).toBeVisible();
  fireEvent.click(screen.getByText('Guardar selección'));
  await waitFor(() => expect(screen.getByRole('alert')).toBeVisible());
  expect(screen.getByRole('checkbox', { name: /Electivo/ })).toBeChecked();
  expect(updateUser).toHaveBeenCalledWith({ data: { mi_ciclo_2026_3: ['BFI04', 'EL101'] } });
});

it.each([false, true])('enlaza la ficha con profesores y respeta el acceso a planchas (%s)', unlocked => {
  render(<MyCycle {...props} library={{ files: [file], selectedCourseIds: unlocked ? ['a'] : [], unlockAllCourses: false }} />);
  expect(screen.getByRole('link', { name: /BFI04/ })).toHaveAttribute('href', '/cursos/a?desde=mi-ciclo&planchas=a');
  fireEvent.click(screen.getByText('Exámenes finales'));
  expect(Boolean(screen.queryByRole('link', { name: 'Descargar' }))).toBe(unlocked);
  expect(Boolean(screen.queryByText('Generar examen final para practicar'))).toBe(unlocked);
  fireEvent.click(screen.getByRole('button', { name: 'Planchas de Electivo' }));
  expect(screen.queryByText(file.title)).toBeNull();
  expect(screen.getByRole('link', { name: /BFI04/ })).toHaveAttribute('href', '/cursos/a?desde=mi-ciclo&planchas=b');
  expect(updateUser).not.toHaveBeenCalled();
});
