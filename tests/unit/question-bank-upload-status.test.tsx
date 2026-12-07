import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QuestionBankUploadStatus } from '@/components/QuestionBankUploadStatus';
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('distingue archivos guardados de preguntas publicadas y muestra bloqueos', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({jobs: [
    {id:'1',status:'waiting_pdf',admin_worksheets:{title:'Word nuevo'}},
    {id:'2',status:'review',admin_worksheets:{title:'PDF nuevo'}},
    {id:'3',status:'done',admin_worksheets:{title:'Revisado'}},
  ]})));
  render(<QuestionBankUploadStatus />);
  expect(await screen.findByText(/2 exámenes pendientes/)).toBeVisible();
  expect(screen.getByText('Falta asociar un PDF al Word')).toBeVisible();
  expect(screen.getByText('Preguntas pendientes de revisión')).toBeVisible();
  expect(screen.queryByText('Revisado')).toBeNull();
  expect(screen.getByRole('link',{name:'Revisar banco de preguntas'})).toHaveAttribute('href','/admin/banco-preguntas');
});
it('no presenta un fallo de consulta como banco actualizado', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('',{status:503})));
  render(<QuestionBankUploadStatus />);
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo consultar');
  expect(screen.queryByText(/0 exámenes pendientes/)).toBeNull();
});
