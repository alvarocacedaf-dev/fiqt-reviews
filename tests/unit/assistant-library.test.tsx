import { expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { AdminWorksheetLibraryTree } from '@/components/AdminWorksheetLibraryManager';
import { toggleAdminWorksheetCourse } from '@/app/planchas-administracion/actions';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/app/planchas-administracion/actions', () => ({ toggleAdminWorksheetCourse: vi.fn() }));

it('abre el destino de RIGOBERTO sin gastar un cupo de selección', () => {
  const course = { id: 'test', name: 'Métodos Numéricos', code: 'PI524', cycle_id: 5 };
  const { container } = render(<AdminWorksheetLibraryTree
    cycles={[{ id: 5, number: 5, name: 'Ciclo 5' }]} courses={[course]} files={[]}
    readOnly selectableCourseLimit={2} selectedCourseIds={[]} initialCycleId={5} initialCourseId={course.id} />);
  expect(container.querySelector('#ciclo-elegido[open] #curso-elegido[open]')).toBeTruthy();
  expect(container.querySelector('#curso-elegido [aria-pressed="false"]')).toBeTruthy();
  expect(toggleAdminWorksheetCourse).not.toHaveBeenCalled();
});
