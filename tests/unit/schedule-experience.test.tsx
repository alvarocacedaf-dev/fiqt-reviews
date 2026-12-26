import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { savedScheduleKey } from '@/lib/schedule/saved';
import { ScheduleExplorer } from '@/components/schedule/ScheduleExplorer';
import { GeneratedScheduleList } from '@/components/schedule/GeneratedScheduleList';
import { SavedSchedule } from '@/components/schedule/SavedSchedule';
import { generateScheduleCombinations } from '@/lib/schedule/generator';
import type { CourseSection } from '@/lib/schedule/types';
import { saveAccountSchedule } from '@/app/armar-horario/actions';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('@/app/armar-horario/actions', () => ({ saveAccountSchedule: vi.fn() }));

const section: CourseSection = {
  id: 'MAT-A', courseId: 'MAT', courseName: 'Matemática completa', section: 'A',
  department: 'TEST', professors: ['Docente'],
  blocks: [
    { id: 'a', courseId: 'MAT', courseName: 'Matemática completa', section: 'A', day: 'Lunes', startTime: '08:00', endTime: '10:00', type: 'Teoría' },
    { id: 'b', courseId: 'MAT', courseName: 'Matemática completa', section: 'A', day: 'Lunes', startTime: '11:00', endTime: '12:00', type: 'Práctica' },
  ],
};
const first = generateScheduleCombinations([[section]]).schedules[0];
const second = { ...first, id: 'second' };

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.mocked(saveAccountSchedule).mockResolvedValue({ error: null });
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
});

describe('experiencia del horario', () => {
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });
  it('muestra en Mi ciclo la elección anterior, ordenada por hora y con su periodo original', () => {
    const schedule = { ...first, blocks: [...first.blocks].reverse() };
    localStorage.setItem('fiqt-reviews-saved-schedule', JSON.stringify({ academicTerm: '2026-2', schedule, position: 2 }));
    render(<SavedSchedule compact accountId="a" />);
    expect(screen.getByText('Mi horario · Opción 2')).toBeVisible();
    expect(screen.getByText(/2026-2 · Guardado/)).toBeVisible();
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('08:00–10:00');
    expect(screen.getByRole('link', { name: 'Ver horario completo' })).toHaveAttribute('href', '/horario');
    expect(screen.getByRole('link', { name: 'Cambiar horario' })).toHaveAttribute('href', '/armar-horario');
  });
  it('separa los nuevos horarios por usuario y actualiza Mi ciclo al guardar desde otra pestaña', async () => {
    const builder = render(<GeneratedScheduleList accountId="a" schedules={[first]} truncated={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar horario' }));
    await screen.findByText(/Horario guardado en tu cuenta/);
    expect(saveAccountSchedule).toHaveBeenCalledWith('a', {
      academicTerm: '2026-2', sections: ['MAT-A'], locked: [], position: 1,
    }, false);
    builder.unmount();
    const { rerender } = render(<SavedSchedule compact accountId="b" />);
    expect(screen.queryByText('08:00–10:00')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Armar mi horario' })).toHaveAttribute('href', '/armar-horario');
    rerender(<SavedSchedule compact accountId="a" />);
    expect(screen.getByText('Mi horario · Opción 1')).toBeVisible();
    const key = savedScheduleKey('a');
    localStorage.setItem(key, JSON.stringify({ academicTerm: '2026-2', schedule: second, position: 2 }));
    fireEvent(window, new StorageEvent('storage', { key }));
    expect(screen.getByText('Mi horario · Opción 2')).toBeVisible();
    expect(refresh).toHaveBeenCalled();
    localStorage.setItem(key, 'incompleto');
    fireEvent(window, new StorageEvent('storage', { key }));
    expect(screen.queryByText('08:00–10:00')).not.toBeInTheDocument();
  });
  it('muestra el horario de la cuenta sin disco local y lo prioriza sobre una copia anterior', () => {
    render(<SavedSchedule compact accountId="a" accountSchedule={{ schedule: first, position: 1 }} />);
    expect(screen.getByText(/Guardado en tu cuenta/)).toBeVisible();
    expect(screen.getByText('08:00–10:00')).toBeVisible();
    const key = savedScheduleKey('a');
    localStorage.setItem(key, JSON.stringify({ academicTerm: '2026-2', schedule: second, position: 2 }));
    fireEvent(window, new StorageEvent('storage', { key }));
    expect(screen.getByText('Mi horario · Opción 1')).toBeVisible();
    expect(screen.queryByText('Guardar en mi cuenta')).toBeNull();
    expect(saveAccountSchedule).not.toHaveBeenCalled();
  });
  it('permite subir el horario anterior únicamente al pulsar Guardar en mi cuenta', async () => {
    localStorage.setItem(savedScheduleKey(), JSON.stringify({ academicTerm: '2026-2', schedule: first }));
    render(<SavedSchedule compact accountId="a" />);
    expect(saveAccountSchedule).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en mi cuenta' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Horario guardado en tu cuenta'));
    expect(saveAccountSchedule).toHaveBeenCalledWith('a', expect.objectContaining({ sections: ['MAT-A'], position: null }), true);
  });
  it('no anuncia sincronización ni reemplaza la copia anterior cuando Supabase falla', async () => {
    vi.mocked(saveAccountSchedule).mockResolvedValueOnce({ error: 'Error de sincronización' });
    localStorage.setItem(savedScheduleKey('a'), 'copia anterior');
    render(<GeneratedScheduleList accountId="a" schedules={[first]} truncated={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar horario' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Error de sincronización');
    expect(localStorage.getItem(savedScheduleKey('a'))).toBe('copia anterior');
    expect(screen.getByRole('button', { name: 'Guardar horario' })).toBeEnabled();
  });
  it('presenta día completo, huecos y días sin clases', () => {
    render(<ScheduleExplorer schedule={first} />);
    fireEvent.click(screen.getByRole('button', { name: 'Día' }));
    expect(screen.queryByText('Selecciona una clase para ver sus detalles.')).not.toBeInTheDocument();
    expect(screen.getByText('60 min libres entre clases')).toBeInTheDocument();
    expect(screen.getAllByText('Matemática completa')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Domingo' }));
    expect(screen.getByText(/No tienes clases este día/)).toBeInTheDocument();
  });
  it('comparar no guarda, guardar reemplaza la única elección', () => {
    render(<GeneratedScheduleList schedules={[first, second]} truncated={false} />);
    fireEvent.click(screen.getByRole('button', { name: /Horario 2/ }));
    expect(localStorage.getItem('fiqt-reviews-saved-schedule')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar horario' }));
    expect(JSON.parse(localStorage.getItem('fiqt-reviews-saved-schedule')!).schedule.id).toBe('second');
    expect(JSON.parse(localStorage.getItem('fiqt-reviews-saved-schedule')!).position).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: /Horario 1/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar horario' }));
    expect(JSON.parse(localStorage.getItem('fiqt-reviews-saved-schedule')!).schedule.id).toBe(first.id);
    expect(screen.getAllByRole('button', { name: 'Horario guardado' })).toHaveLength(1);
  });
  it('informa cuando no se puede guardar', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied'); });
    render(<GeneratedScheduleList schedules={[first]} truncated={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar horario' }));
    expect(screen.getByRole('status')).toHaveTextContent('No se pudo guardar');
  });
  it('lee el formato de guardado anterior y abre consulta diaria en móvil', () => {
    localStorage.setItem('fiqt-reviews-saved-schedule', JSON.stringify({ academicTerm: '2026-2', schedule: first }));
    render(<SavedSchedule />);
    expect(screen.getByText('Tu horario guardado')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mi horario guardado' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Horario 1' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Día' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('tolera datos corruptos sin borrar el guardado', () => {
    localStorage.setItem('fiqt-reviews-saved-schedule', '{bad');
    render(<SavedSchedule />);
    expect(screen.getByRole('status')).toHaveTextContent('No se pudo acceder');
    expect(localStorage.getItem('fiqt-reviews-saved-schedule')).toBe('{bad');
  });
  it('conserva el número del horario al abrirlo y volver a guardarlo', () => {
    localStorage.setItem('fiqt-reviews-saved-schedule', JSON.stringify({ academicTerm: '2026-2', schedule: second, position: 2 }));
    render(<SavedSchedule />);
    expect(screen.getByRole('heading', { name: 'Horario 2' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Horario guardado' }));
    expect(JSON.parse(localStorage.getItem('fiqt-reviews-saved-schedule')!).position).toBe(2);
  });
});
