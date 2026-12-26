import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { conflicts, findAnswer } from '@/lib/assistant/match';
import { starter, mergeKnowledge } from '@/lib/assistant/knowledge';
import AssistantChat from '@/components/assistant/AssistantChat';
import { AssistantTraining } from '@/components/assistant/AssistantTraining';
import { saveEntry } from '@/app/admin/asistente/actions';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ rpc }) }));
vi.mock('@/app/admin/asistente/actions', () => ({ saveEntry:vi.fn(), discardQuestion:vi.fn() }));

it('keeps the 50 reviewed answers and 500 distinct variants editable without losing overrides', () => {
  expect(starter).toHaveLength(50);
  expect(new Set(starter.map(item => item.id)).size).toBe(50);
  for (const item of starter) expect(item.aliases, item.id).toHaveLength(10);
  const override = {...starter[0], answer: 'Respuesta personalizada', enabled: false};
  expect(mergeKnowledge([override])[0]).toEqual(override);
});

it('recognizes every initial phrase and common variants, offers choices for ambiguous questions', () => {
  for (const entry of starter) {
    expect(conflicts(entry, starter)).toBeUndefined();
    for (const text of [entry.question, ...entry.aliases]) {
      expect(findAnswer(text, starter).answer?.id, text).toBe(entry.id);
    }
  }
  for (const [q, id] of Object.entries({
    'Hola, como verifico mis cursos??':'verify', 'como guardo mi horario':'schedule',
    'DONDE DESCARGAR PLANCHAS':'download', 'Quiero generar un examen':'exam',
    'como desbloqueo las planchas':'all', '2 reseñas y 3 planchas':'two',
    'cómo subo mi evidencia':'verify', 'ya yapee':'yape',
    'Hola Rigoberto, ¿cómo verifico mis cursos?':'verify', 'Yape, Rigoberto':'yape',
    'cómo elimino un curso de mi ciclo':'remove', 'cómo retiro una materia de mi lista':'remove',
    'Rigoberto cómo descargo solo las PC2':'zip', 'cuánto demora mi verificación':'verified',
  })) expect(findAnswer(q, starter).answer?.id, q).toBe(id);
  expect(findAnswer('planchas', starter).answer).toBeNull();
  expect(findAnswer('planchas', starter).suggestions.length).toBeGreaterThan(1);
  expect(findAnswer('cuánto cuesta el almuerzo', starter).answer).toBeNull();
});

it('honors custom teaching, pauses and duplicate detection', () => {
  const item = { ...starter[0], question:'¿Dónde estudio?', aliases:['ir a la biblioteca'] };
  expect(findAnswer('ir a la biblioteca', mergeKnowledge([item])).answer).toEqual(item);
  expect(findAnswer('ir a la biblioteca', mergeKnowledge([{...item,enabled:false}])).answer).toBeNull();
  expect(conflicts({...item, id:'other', aliases:['VERIFICACION']}, starter)).toEqual(starter[0]);
});

it('matches locally and only sends a single question after explicit confirmation', async () => {
  rpc.mockResolvedValueOnce({data:[]}).mockResolvedValueOnce({data:true});
  render(<AssistantChat close={() => {}} />);
  expect(screen.getByRole('dialog', { name: /RIGOBERTO/ })).toBeTruthy();
  expect(screen.getByText(/Soy RIGOBERTO/)).toBeTruthy();
  fireEvent.click(await screen.findByText(starter[0].question));
  expect(screen.getByText(starter[0].answer)).toBeTruthy();
  expect(screen.getByRole('link').getAttribute('href')).toBe('/verificacion');
  fireEvent.change(screen.getByLabelText('Tu pregunta'),{target:{value:'¿Cuánto cuesta el almuerzo?'}});
  fireEvent.click(screen.getByLabelText('Preguntar'));
  expect(screen.getByText(/Todavía no tengo/)).toBeTruthy();
  fireEvent.click(screen.getAllByText(/Enviar duda a revisión/)[1]);
  expect(rpc).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText('Enviar esta duda'));
  await screen.findByText(/Duda enviada/);
  expect(rpc).toHaveBeenLastCalledWith('submit_assistant_question',{ p_question:'¿Cuánto cuesta el almuerzo?' });
});

it('owner can teach a new wording for an existing answer and test it without reporting', async () => {
  const question = '¿Dónde valido mis clases?';
  vi.mocked(saveEntry).mockResolvedValue(null);
  render(<AssistantTraining readOnly={false} entries={starter} pending={[{id:'p',question,hits:2,last_seen:'2026-01-01'}]} />);
  fireEvent.click(screen.getByText(/Pendientes/));
  fireEvent.click(screen.getByText('Enseñar respuesta'));
  fireEvent.change(screen.getByLabelText('Elegir respuesta'),{target:{value:starter[0].id}});
  fireEvent.click(screen.getByText('Guardar y publicar'));
  await waitFor(() => expect(saveEntry).toHaveBeenCalledWith({...starter[0], aliases:[...starter[0].aliases, question]},'p'));
  await screen.findByText(/Respuesta guardada/);
  fireEvent.click(screen.getByText('Probar'));
  fireEvent.change(screen.getByLabelText(/Simula/), {target:{value:'verificar curso'}});
  expect(screen.getByText(starter[0].answer)).toBeTruthy();
  expect(screen.queryByText(/Enviar duda a revisión/)).toBeNull();
});
