import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AdminWorksheetLibraryTree } from '@/components/AdminWorksheetLibraryManager';
import bank from '@/data/question-banks/pi524-final.json';
import { EXAM_GENERATORS } from '@/lib/examGeneratorConfig';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/app/planchas-administracion/actions', () => ({ toggleAdminWorksheetCourse: vi.fn() }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('conserva los ciclos, las fuentes y las figuras de PI524 sin duplicar el solucionario', () => {
  expect(EXAM_GENERATORS['pi524-final'].courseId).toBe(bank.courseId);
  expect(bank.sources).toHaveLength(11);
  expect(bank.questions).toHaveLength(23);
  expect(new Set(bank.questions.map(q => q.term)).size).toBe(10);
  expect(new Set(bank.questions.map(q => q.sha256)).size).toBe(bank.questions.length);
  expect(new Set(bank.questions.map(q => q.duplicateKey)).size).toBe(bank.questions.length);
  for (const q of bank.questions) {
    expect(bank.sources.some(s => s.id === q.sourceId)).toBe(true);
    expect(q.sourcePages).toEqual([...new Set(q.rectangles.map(r => r[1]))]);
    expect(q.assetPath).toBe('question-bank/pi524-final/v1/' + q.id + '.jpg');
    expect(q.status).toBe('reviewed');
  }
  expect(bank.questions.find(q => q.term === '2025-2')?.sourcePages).toEqual([1, 2]);
});

it.each([true, false])('ofrece el generador solo en la carpeta de finales con acceso (%s)', unlocked => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  const course = { id: bank.courseId, name: bank.courseName, code: bank.courseCode, cycle_id: 5 };
  const file = { id: '1', title: 'Final 2026-1', course_id: course.id, academic_term: '2026-1',
    file_name: 'examen.pdf', mime_type: 'application/pdf', file_size: 2000, created_at: '2026-12-01', storage_provider: 'r2' as const };
  render(<AdminWorksheetLibraryTree cycles={[{ id: 5, number: 5, name: 'Ciclo 5' }]} courses={[course]}
    files={[{ ...file, exam_type: 'final' }, { ...file, id: '2', exam_type: 'midterm' }]}
    readOnly unlockAllCourses={unlocked} />);
  fireEvent.click(screen.getByText('Ciclo 5'));
  fireEvent.click(screen.getByText(/PI524 —/));
  const link = () => screen.queryByRole('link', { name: 'Generar examen final para practicar' });
  fireEvent.click(screen.getByText('Exámenes parciales'));
  expect(link()).toBeNull();
  fireEvent.click(screen.getByText('Exámenes finales'));
  if (unlocked) expect(link()).toHaveAttribute('href', '/planchas-administracion/generar-examen?bank=pi524-final');
  else expect(link()).toBeNull();
});
