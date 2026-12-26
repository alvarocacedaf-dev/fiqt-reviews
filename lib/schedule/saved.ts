import { SCHEDULE_DAYS, type GeneratedSchedule } from './types';

export const SCHEDULE_TERM = '2026-2';
const legacyKey = 'fiqt-reviews-saved-schedule';

export function savedScheduleKey(accountId?: string) {
  return accountId ? `${legacyKey}:${accountId}` : legacyKey;
}

export type SavedChoice = {
  schedule: GeneratedSchedule;
  position: number | null;
  message?: never;
};

export type ScheduleSnapshot = SavedChoice | {
  message: string;
  schedule?: never;
  position?: never;
};

export function schedulePreference(schedule: GeneratedSchedule, position: number | null) {
  return {
    academicTerm: SCHEDULE_TERM,
    sections: schedule.sections.map(section => section.id),
    locked: schedule.lockedSectionIds,
    position,
  };
}

function validSchedule(s: GeneratedSchedule | undefined): s is GeneratedSchedule {
  return Boolean(s && typeof s.id === 'string' && Array.isArray(s.blocks) && s.blocks.length
    && Array.isArray(s.sections) && Array.isArray(s.conflicts) && Array.isArray(s.lockedSectionIds)
    && s.sections.every(section => section && typeof section.id === 'string' && Array.isArray(section.blocks))
    && s.conflicts.every(conflict => conflict && Array.isArray(conflict.blocks) && conflict.blocks.length === 2
      && conflict.blocks.every(item => item && typeof item.id === 'string'))
    && s.blocks.every(b => b && typeof b.id === 'string' && typeof b.courseId === 'string'
      && typeof b.courseName === 'string' && typeof b.section === 'string' && typeof b.type === 'string'
      && (b.professorName == null || typeof b.professorName === 'string')
      && SCHEDULE_DAYS.includes(b.day) && /^\d{2}:\d{2}$/.test(b.startTime) && /^\d{2}:\d{2}$/.test(b.endTime)));
}

export function readSavedSchedule(accountId?: string): ScheduleSnapshot {
  try {
    // The original builder saved a single browser-wide choice with no account ID.
    const raw = localStorage.getItem(savedScheduleKey(accountId)) ?? localStorage.getItem(legacyKey);
    if (!raw) return { message: 'Todavía no has guardado un horario en este navegador.' };
    const value = JSON.parse(raw);
    if (value?.academicTerm !== SCHEDULE_TERM) {
      return { message: `El horario guardado pertenece a otro periodo. Genera uno para ${SCHEDULE_TERM}.` };
    }
    if (!validSchedule(value.schedule)) {
      return { message: 'No se pudo leer el horario guardado. Genera y guarda uno nuevo.' };
    }
    return {
      schedule: value.schedule,
      position: Number.isInteger(value.position) && value.position > 0 ? value.position : null,
    };
  } catch {
    return { message: 'No se pudo acceder al horario guardado. Comprueba que tu navegador permita almacenamiento local.' };
  }
}
