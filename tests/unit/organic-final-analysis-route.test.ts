// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ access: vi.fn(), download: vi.fn() }));
vi.mock('@/lib/physicsExamAccess', () => ({ physicsExamAccess: mocks.access }));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({ storage: { from: () => ({ download: mocks.download }) } }) }));
import { GET } from '@/app/api/exam-analysis/organic-final/route';

beforeEach(() => { vi.clearAllMocks(); mocks.access.mockResolvedValue(200); });
it.each([401, 403])('bloquea acceso sin permiso (%s) antes de leer el archivo', async status => {
  mocks.access.mockResolvedValue(status);
  expect((await GET()).status).toBe(status);
  expect(mocks.download).not.toHaveBeenCalled();
});
it('entrega exactamente el documento privado con el permiso del curso QU328', async () => {
  mocks.download.mockResolvedValue({ data: new Blob(['%PDF-original']), error: null });
  const response = await GET();
  expect(response.status).toBe(200);
  expect(mocks.access).toHaveBeenCalledWith('d0d588a3-9e52-4531-8e9a-75442c6f503e');
  expect(await response.text()).toBe('%PDF-original');
  expect(response.headers.get('content-type')).toBe('application/pdf');
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  expect(response.headers.get('content-disposition')).toContain('attachment;');
});
it('reporta un fallo de almacenamiento sin devolver una descarga vacía', async () => {
  mocks.download.mockResolvedValue({ data: null, error: { message: 'unavailable' } });
  expect((await GET()).status).toBe(503);
});
