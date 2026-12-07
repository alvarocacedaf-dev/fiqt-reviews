import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PracticeExamGenerator } from '@/components/PracticeExamGenerator';
import { EXAM_GENERATORS } from '@/lib/examGeneratorConfig';
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('actualiza el tamaño del banco al generar aunque la pestaña se abriera antes de publicar preguntas', async () => {
  vi.stubGlobal('fetch',vi.fn(async()=>Response.json({available:54,examCount:10,restarted:false,questions:[{id:'new',sourceTitle:'Nuevo',originalNumber:1,page:1}]})));
  render(<PracticeExamGenerator available={46} examCount={9} config={EXAM_GENERATORS['qu328-final']} />);
  fireEvent.click(screen.getByRole('button',{name:'Generar examen'}));
  expect(await screen.findByText(/Banco de 54 preguntas revisadas de 10 exámenes/)).toBeVisible();
  expect(screen.queryByText(/Banco de 46 preguntas/)).toBeNull();
});
