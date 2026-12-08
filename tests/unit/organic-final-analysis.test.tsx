import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { OrganicFinalAnalysis } from '@/components/OrganicFinalAnalysis';

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn(async () => new Response('%PDF-test', { headers: { 'Content-Type': 'application/pdf' } })));
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:report'), revokeObjectURL: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('muestra carga inmediatamente, espera 30 segundos y evita el doble envío', async () => {
  render(<OrganicFinalAnalysis />);
  const button = screen.getByRole('button', { name: /Generar un análisis/ });
  fireEvent.click(button); fireEvent.click(button);
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute('aria-busy', 'true');
  expect(screen.getByRole('status')).toHaveTextContent('Por favor espere un momento mientras que hagamos el analisis');
  await act(() => vi.advanceTimersByTimeAsync(29999));
  expect(fetch).not.toHaveBeenCalled();
  await act(() => vi.advanceTimersByTimeAsync(1));
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('link', { name: 'Descargar análisis PDF' })).toHaveAttribute('download', 'Analisis_final_Quimica_Organica_I_2018-2026.pdf');
  expect(button).toBeEnabled();
});

it('cancela la espera si se cambia de carpeta', async () => {
  const { unmount } = render(<OrganicFinalAnalysis />);
  fireEvent.click(screen.getByRole('button'));
  unmount();
  await act(() => vi.advanceTimersByTimeAsync(30000));
  expect(fetch).not.toHaveBeenCalled();
});

it('muestra el error de permisos y permite reintentar sin descargar un error como PDF', async () => {
  vi.mocked(fetch).mockResolvedValue(new Response('', { status: 403 }));
  render(<OrganicFinalAnalysis />);
  fireEvent.click(screen.getByRole('button'));
  await act(() => vi.advanceTimersByTimeAsync(30000));
  expect(screen.getByRole('alert')).toHaveTextContent('Necesitas acceso');
  expect(screen.getByRole('button')).toBeEnabled();
  expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
});
