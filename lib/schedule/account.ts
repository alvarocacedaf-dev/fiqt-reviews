import scheduleData from '@/data/schedule-2026-2.json';
import { MY_TERM } from '@/lib/myCycle';
import { buildSchedule } from './generator';
import { SCHEDULE_TERM, type SavedChoice } from './saved';
import type { CourseSection, LockedSectionMap } from './types';

// Store the user's choice, not a copy of the timetable or the teachers' details.
export const SCHEDULE_KEY = 'mi_horario_' + MY_TERM.replace('-', '_');
const catalog = new Map((scheduleData.sections as CourseSection[]).map(section => [section.id, section]));

export function restoreAccountSchedule(value: unknown): SavedChoice | null {
  if (!value || typeof value !== 'object') return null;
  const { academicTerm, sections, locked, position } = value as Record<string, unknown>;
  if (academicTerm !== SCHEDULE_TERM || !Array.isArray(sections) || !sections.length || sections.length > catalog.size
    || !Array.isArray(locked) || locked.length > sections.length || new Set(locked).size !== locked.length
    || (position !== null && (typeof position !== 'number' || !Number.isInteger(position) || position < 1 || position > 3))) {
    return null;
  }
  const chosen: CourseSection[] = [];
  const courses = new Set<string>();
  const locks: LockedSectionMap = {};
  for (const id of sections) {
    const section = catalog.get(id);
    if (!section?.blocks.length || courses.has(section.courseId)) return null;
    chosen.push(section);
    courses.add(section.courseId);
    if (locked.includes(id)) locks[section.courseId] = id;
  }
  if (Object.keys(locks).length !== locked.length) return null;
  return { schedule: buildSchedule(chosen, locks), position };
}
