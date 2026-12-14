// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import { buildPracticeExamPdf, practiceExamDate } from '@/lib/practiceExamPdf';
import { EXAM_GENERATORS } from '@/lib/examGeneratorConfig';
import { getExamBank } from '@/lib/examQuestionBank';
import { openExamDocument } from '@/lib/questionBankExtractor';

const bank = getExamBank('qu328-final');
async function picture(height: number) {
  const canvas = createCanvas(1000, height); const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white'; ctx.fillRect(0, 0, 1000, height);
  ctx.fillStyle = 'black'; ctx.font = '24px Arial'; ctx.fillText('Enunciado y figura de prueba', 10, 30);
  ctx.strokeRect(10, 40, 980, height - 50);
  return canvas.encode('jpeg');
}
describe('PDF de examen generado', () => {
  it('no amplía los recortes de una columna y permite compartir página', async () => {
    const image = await picture(650);
    const topics = getExamBank('bfi04-final');
    const questions = topics.questions.slice(0, 2).map(q => ({ ...q, printWidth: 245 }));
    const bytes = await buildPracticeExamPdf(questions, async () => image, topics);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  });
  it.each([
    ['2026-12-15T04:59:59Z', '14/12/2026'],
    ['2026-12-15T05:00:00Z', '15/12/2026'],
  ])('usa el ciclo 2026-1 y la fecha de Lima en BFI04 para %s', async (instant, expectedDate) => {
    const image = await picture(90);
    const topics = getExamBank('bfi04-final');
    const bytes = await buildPracticeExamPdf(topics.questions.slice(0, 2), async () => image, topics, new Date(instant));
    const document = await openExamDocument(bytes, true);
    try {
      const lines = (await document.page(1)).lines.map(l => l.text);
      const text = lines.join(' ');
      expect(text).toContain('TOPICOS ESPECIALES DE LA FISICA (BFI04)');
      // The original PDF splits some numbers across separate text runs.
      const compact = text.replace(/\s+/g, '');
      expect(compact).toContain('CICLO:2026-1');
      expect(compact).toContain(expectedDate);
      expect(compact).not.toContain('CICLO:2025-2');
      expect(compact).not.toContain('15/12/2025');
      expect(text).toContain('EXAMEN FINAL');
      expect(compact).toContain('Tiempo110minutos');
      expect(text).toContain('calculadora');
      expect(lines.filter(line => line.startsWith('Pregunta '))).toEqual(['Pregunta 1', 'Pregunta 2']);
      expect(text).not.toContain('Tiempo: libre');
      expect(text).not.toContain('BFI01');
      expect(text).not.toContain('QU328');
    } finally { await document.close(); }
  }, 30000);
  it('usa la fecha de Lima incluso antes de la medianoche local', () => {
    expect(practiceExamDate(new Date('2026-11-24T03:00:00Z'))).toBe('23 de noviembre de 2026');
    expect(practiceExamDate(new Date('2026-11-24T05:00:00Z'))).toBe('24 de noviembre de 2026');
  });
  it('comparte página entre preguntas cortas y conserva encabezado y procedencia', async () => {
    const image = await picture(90);
    const bytes = await buildPracticeExamPdf(bank.questions.slice(0, 3), async () => image, bank, new Date('2026-11-24T03:00:00Z'));
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(1);
    const document = await openExamDocument(bytes, true);
    try {
      const rendered = await document.page(1);
      const text = rendered.lines.map(l => l.text).join(' ');
      expect(text).toContain('23 de noviembre de 2026');
      expect(text).toContain('2026-2 (examen generado con IA de examenes pasados)');
      expect(rendered.lines.map(l => l.text)).toContain('Pregunta 3');
      expect(text).toContain('Procedencia de las preguntas');
      expect(text).toContain('no es un examen oficial');
    } finally { await document.close(); }
  }, 30000);
  it('pagina preguntas altas sin páginas vacías y mantiene las notas de Física', async () => {
    const image = await picture(1400);
    const questions = getExamBank('bfi01-pc1').questions.slice(0, 2).map(q => ({ ...q, gravity: 9.8, containsAnnotations: true }));
    const bytes = await buildPracticeExamPdf(questions, async () => image, EXAM_GENERATORS['bfi01-pc1']);
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(3);
    const document = await openExamDocument(bytes, true);
    try {
      const rendered = await document.page(2);
      const text = rendered.lines.map(l => l.text).join(' ');
      expect(rendered.lines.map(l => l.text)).toContain('Pregunta 2');
      expect(text).toContain('9,8 m/s²');
      expect(text).toContain('anotaciones manuscritas');
    } finally { await document.close(); }
  }, 30000);
});
