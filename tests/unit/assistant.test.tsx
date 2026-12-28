import { readdirSync } from 'node:fs';
import { syllabusSummaries } from '@/lib/assistant/syllabusSummaries';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { conflicts, findAnswer, phrase } from '@/lib/assistant/match';
import { starter, mergeKnowledge, destinations } from '@/lib/assistant/knowledge';
import { courses, sections } from '@/lib/assistant/catalog';
import { courseLaboratoryGuides } from '@/lib/courseLaboratoryGuides';
import AssistantChat from '@/components/assistant/AssistantChat';
import { AssistantTraining } from '@/components/assistant/AssistantTraining';
import { saveEntry } from '@/app/admin/asistente/actions';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ rpc }) }));
vi.mock('@/app/admin/asistente/actions', () => ({ saveEntry:vi.fn(), discardQuestion:vi.fn() }));

it('answers lab counts from the guide without confusing them with class hours or another course', () => {
  for (const q of ['ya que sabes mas de 40 silabus , dime cuantos laboratorios tiene el curso de quimica organica I',
    'QU 328, ¿cuántas prácticas de laboratorio hay?', '¿Cuántos labos llevo en orgánica 1?']) {
    const result = findAnswer(q, starter).answer;
    expect(result?.answer).toContain('12 prácticas');
    expect(result?.path).toBe(courseLaboratoryGuides.QU328);
  }
  for (const q of ['cuántos laboratorios tiene química orgánica II','cuántos laboratorios tiene física 1']) {
    expect(findAnswer(q,starter).answer).toBeNull();
  }
});

it('keeps 801 answers and 25006 distinct variants editable without losing overrides', () => {
  expect(starter).toHaveLength(801);
  expect(new Set(starter.map(item => item.id)).size).toBe(801);
  expect(new Set(starter.map(item => item.answer)).size).toBe(801);
  expect(starter.flatMap(item => item.aliases)).toHaveLength(25006);
  for (const item of starter) {
    expect(item.aliases.length, item.id).toBeLessThanOrEqual(40);
    expect(item.answer.length).toBeLessThanOrEqual(1500);
    expect(item.id.length).toBeLessThanOrEqual(64);
    expect(item.path ? Object.hasOwn(destinations, item.path) : item.id.startsWith('math-')).toBe(true);
  }
  const prompts = starter.flatMap(item => [item.question, ...item.aliases]);
  expect(new Set(prompts.map(phrase)).size).toBe(25807);
  const override = {...starter[0], answer: 'Respuesta personalizada', enabled: false};
  expect(mergeKnowledge([override])[0]).toEqual(override);
});

it('separates physics definitions, worked examples, misconceptions and course navigation', () => {
  for (const code of ['BFI01','BFI02','BFI03','BFI04']) {
    const path = courses.find(item => item.code === code)?.path;
    const group = starter.filter(item => item.id.startsWith('phys-') && item.path === path);
    expect(group).toHaveLength(75);
    expect(group.flatMap(entry => entry.aliases)).toHaveLength(2500);
  }
  for (const [question, id] of Object.entries({
    '¿Qué es la cantidad de movimiento?':'phys-cantidad-de-movimiento',
    'Cantidad de movimiento':'course-PI142',
    '¿Qué es el movimiento rectilíneo uniforme?':'phys-mru',
    '¿Qué es el MRUV?':'phys-mruv',
    '¿Qué es RMN?':'phys-resonancia-magnetica-nuclear',
    'Explícame la segunda ley de Newton':'phys-segunda-ley-de-newton',
    'Dame un ejemplo de la segunda ley de Newton':'phys-segunda-ley-de-newton-ex',
    '¿La normal siempre es igual al peso?':'phys-fuerza-normal-faq',
  })) expect(findAnswer(question,starter).answer?.id,question).toBe(id);
});

it('links every local syllabus to its summary and marks missing documents', () => {
  const codes = readdirSync('public/silabos').filter(f => f.endsWith('.pdf')).map(f => f.split('-')[0]);
  expect(Object.keys(syllabusSummaries).sort()).toEqual(codes.sort());
  for (const {code, name, shortName} of courses) {
    for (const q of ['de qué trata ' + code, 'qué temas se ven en ' + name, 'temario de ' + shortName]) {
      const result = findAnswer(q,starter).answer;
      expect(result?.id,q).toBe('course-' + code);
      expect(result?.answer).toContain(syllabusSummaries[code] ?? 'Aún no tengo el sílabo');
    }
  }
  expect(findAnswer('¿De qué trata QU 328?',starter).answer?.answer).toContain('grupos funcionales');
  expect(findAnswer('¿Qué se ve en física?',starter).suggestions).toHaveLength(3);
});

it('links each catalog code to its course and lists it under the right section', () => {
  expect(courses).toHaveLength(82);
  expect(new Set(courses.map(c => c.path)).size).toBe(courses.length);
  expect(sections).toHaveLength(12);
  for (const course of courses) {
    const result = findAnswer(course.code, starter).answer;
    expect(result?.path).toBe(course.path);
    expect(findAnswer('planchas de ' + course.code, starter).answer?.path)
      .toBe('/planchas-administracion?curso=' + course.code + '#curso-elegido');
    expect(result?.answer).toContain(course.credits + ' créditos');
    const section = starter.find(item => item.id === 'section-' + course.sectionId);
    expect(section?.answer).toContain(course.code + ' · ' + course.name);
    expect(section?.path).toBe('/ciclos/' + course.sectionId);
  }
  expect(findAnswer('electivos', starter).answer?.path).toBe('/ciclos/22');
  expect(findAnswer('complementarios', starter).answer?.path).toBe('/ciclos/23');
  expect(findAnswer('Física', starter).suggestions.map(item => item.id)).toEqual([
    'course-BFI01', 'course-BFI02', 'course-BFI03',
  ]);
  for (const code of ['QU328', 'QU428']) {
    expect(findAnswer('Guía de laboratorio ' + code, starter).answer?.path).toBe(courseLaboratoryGuides[code]);
  }
});

it('recognizes every initial phrase and common variants, offers choices for ambiguous questions', () => {
  for (const entry of starter) {
    for (const text of [entry.question, ...entry.aliases]) {
      expect(findAnswer(text, starter).answer?.id, text).toBe(entry.id);
    }
  }
  for (const [q, id] of Object.entries({
    'Hola, como verifico mis cursos??':'verify', 'como guardo mi horario':'schedule',
    'parciales de PI524':'worksheets-PI524', 'finales de QU 328':'worksheets-QU328',
    'exámenes pasados de física 2':'worksheets-BFI02', 'planchas de electivos':'library-22',
    'controles de QU428':'physical-controls', 'quiero generar un final de métodos numéricos':'numerical',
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

it('distinguishes nearby topics, ignores paused answers and asks about ambiguous variants', () => {
  const snapshot = mergeKnowledge([]);
  for (const [q, id] of Object.entries({
    'Hola Rigoberto, ¿cuántos archivos pide la entrega previa del match?': 'delivery-size',
    'peso máximo de adjuntos del chat': 'attachment',
    'necesito enviar un archivo por chat': 'attachment',
    'qué archivo admite el chat': 'attachment',
    'cómo cambio mi clave': 'password',
    '¿Cuántos créditos tiene QU 328?': 'course-QU328',
    'Docentes de Química Orgánica 2': 'course-QU338',
    'En qué ciclo está física 2': 'course-BFI02',
    '¿Qué cursos hay en el ciclo 5?': 'section-5',
    '¿Qué cursos hay en el cuarto ciclo?': 'section-4',
    'Guía de laboratorio QU428': 'lab-qu428',
    '¿Cuántas imágenes permite una denuncia?': 'report-files',
    'cómo saco la boleta en intralu': 'intralu',
    'quiero generar un final de métodos numéricos': 'numerical',
    'cómo descargo el horario': 'image',
    'no me deja descargar las planchas': 'locked',
  })) expect(findAnswer(q, snapshot).answer?.id, q).toBe(id);
  const entry = snapshot[0];
  const custom = {...entry, id: 'my-entry', answer: 'Otra respuesta'};
  expect(findAnswer(entry.question, mergeKnowledge([custom])).answer).toBeNull();
  expect(findAnswer(entry.question, mergeKnowledge([{...entry, enabled:false}])).answer?.id).not.toBe(entry.id);
});

it('honors custom teaching, pauses and duplicate detection', () => {
  const item = { ...starter[0], question:'¿Dónde estudio?', aliases:['ir a la biblioteca'] };
  expect(findAnswer('ir a la biblioteca', mergeKnowledge([item])).answer).toEqual(item);
  expect(findAnswer('ir a la biblioteca', mergeKnowledge([{...item,enabled:false}])).answer).toBeNull();
  expect(conflicts({...item, id:'other', aliases:['VERIFICACION']}, starter)).toEqual(starter[0]);
});

it('checks usage and only submits feedback after explicit confirmation', async () => {
  rpc.mockResolvedValueOnce({data:[]}).mockResolvedValueOnce({data:{status:'ok'}})
    .mockResolvedValueOnce({data:{status:'ok'}}).mockResolvedValueOnce({data:true});
  render(<AssistantChat close={() => {}} />);
  expect(screen.getByRole('dialog', { name: /RIGOBERTO/ })).toBeTruthy();
  expect(screen.getByText(/Soy RIGOBERTO/)).toBeTruthy();
  fireEvent.click(await screen.findByText(starter[0].question));
  expect(await screen.findByText(starter[0].answer)).toBeTruthy();
  expect(screen.getByRole('link').getAttribute('href')).toBe('/verificacion');
  fireEvent.change(screen.getByLabelText('Tu pregunta'),{target:{value:'¿Cuánto cuesta el almuerzo?'}});
  fireEvent.click(screen.getByLabelText('Preguntar'));
  expect(await screen.findByText(/Todavía no tengo/)).toBeTruthy();
  fireEvent.click(screen.getAllByText(/Enviar duda a revisión/)[1]);
  expect(rpc).toHaveBeenCalledTimes(3);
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
  await waitFor(() => expect(screen.getByText('Probar').hasAttribute('disabled')).toBe(false));
  fireEvent.click(screen.getByText('Probar'));
  fireEvent.change(await screen.findByLabelText(/Simula/), {target:{value:'verificar curso'}});
  expect(screen.getByText(starter[0].answer)).toBeTruthy();
  expect(screen.queryByText(/Enviar duda a revisión/)).toBeNull();
});
