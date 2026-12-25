import type { Course } from '@/lib/types';

export const MY_TERM = '2026-3';
export const MY_COURSES_KEY = 'mi_ciclo_' + MY_TERM.replace('-', '_');

// Keep the account preference compact. It is never proof of enrollment or access.
export function courseKey(course: Pick<Course, 'code' | 'id'>) {
  return course.code || course.id;
}

export function coursesForTerm(catalog: Course[], preference: unknown) {
  if (!Array.isArray(preference)) return [];
  const selected = new Set(preference);
  return catalog.filter(course => selected.has(courseKey(course)));
}
