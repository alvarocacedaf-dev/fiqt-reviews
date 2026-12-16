import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

// Coordinates on pages normalized to 700 px wide: page, left, top, right, bottom.
// Source order is pinned by the checked-in manifest, never by a new catalog query.
const path = 'data/question-banks/pi524-final.json';
const { sources } = JSON.parse(await readFile(path, 'utf8'));
const root = 'tmp/pi524';
const originals = process.argv[2] || join(root, 'originals');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const files = new Map();
for (const name of await readdir(originals)) {
  if (/\.pdf$/i.test(name)) files.set(hash(await readFile(join(originals, name))), join(originals, name));
}
await mkdir(join(root, 'questions'), { recursive: true });
const pages = new Map();
for (const [i, source] of sources.entries()) {
  const file = files.get(source.sha256);
  if (!file) throw new Error('Falta el PDF original verificado de ' + source.title);
  source.questionCount = 0;
  source.notes = '';
  execFileSync('pdftoppm', ['-scale-to','2400','-jpeg','-jpegopt','quality=96',file,join(root,'p'+i)]);
}
for (const name of await readdir(root)) {
  const match = name.match(/^p(\d+)-(\d+)\.jpg$/);
  if (match) pages.set(match[1] + '/' + Number(match[2]), join(root, name));
}

const items = [
  [0,1,[1,76,311,642,725]],
  [0,2,[1,76,748,662,889],[2,77,109,626,326]],
  [0,3,[2,76,362,642,704]],
  [1,1,[1,68,283,640,722]],
  [1,2,[2,68,47,643,461]],
  [2,1,[1,62,261,638,838]],
  [3,1,[1,76,232,634,813],[2,76,83,634,333]],
  [5,1,[1,71,201,662,739]],
  // Problem 2 also needs the first table, R and equation (2) from page 1.
  [5,2,[1,72,364,667,473],[1,72,501,667,739],[2,72,51,667,635]],
  [6,1,[1,80,221,650,393]],
  [6,2,[1,80,397,650,518]],
  [6,3,[1,80,523,650,761]],
  [6,4,[2,72,47,639,555]],
  [7,1,[1,65,213,646,767]],
  [7,2,[2,64,49,645,581]],
  [8,1,[1,78,247,614,410]],
  [8,2,[1,79,416,620,736],[2,106,38,390,345]],
  [8,3,[3,94,103,612,420]],
  [8,4,[3,94,428,612,750]],
  // Problem 2(c) requires the result of problem 1(a). Keep both diagrams.
  [9,1,[1,99,214,598,692],[2,113,118,483,396],[2,98,400,513,716]],
  // Separate printed lines from handwritten answers in the last scan.
  [10,1,[1,71,193,327,225],[1,71,232,550,255],[1,71,256,458,302],
    [1,71,306,513,331],[1,71,336,439,452],[1,71,454,341,476],[1,71,482,330,506]],
  [10,3,[2,74,77,635,121],[2,74,121,411,193],[2,74,195,309,212],
    [2,74,228,499,267],[2,74,295,633,329],[2,230,333,531,402]],
  [10,4,[2,74,414,630,796]],
];
sources[0].notes = 'Se excluyen los datos personales, firmas, pies de página y las soluciones de las páginas 3 a 13.';
sources[1].notes = 'Solo hay dos enunciados completos en el PDF entregado.';
sources[4].notes = 'Solucionario sin enunciados completos. No se agrega como examen independiente.';
sources[5].notes = 'La segunda pregunta incluye los datos necesarios de la primera página. Se excluye el desarrollo.';
sources[9].notes = 'Los problemas 1 y 2 se resuelven juntos por la comparación solicitada en 2(c).';
sources[10].notes = 'Se excluye P2 por falta de la tabla impresa. Se separaron los cálculos manuscritos de P1 y P3.';

const questions = [];
for (const [index, originalNumber, ...regions] of items) {
  const source = sources[index];
  const term = source.title.match(/20\d\d-\d/)[0];
  const id = 'pi524-final-' + term + '-q' + originalNumber;
  const parts = [];
  for (const [page, x, y, right, bottom] of regions) {
    const image = sharp(pages.get(index + '/' + page));
    const scale = (await image.metadata()).width / 700;
    const [left, top, end, base] = [x,y,right,bottom].map(n => Math.round(n * scale));
    const rect = { left, top, width: end - left, height: base - top };
    const input = await image.extract(rect).png().toBuffer();
    parts.push({ input, width: rect.width, height: rect.height });
  }
  // Keep the two tank diagrams side by side so all data fits on a single sheet.
  if (index === 9) {
    const figures = parts.splice(1);
    const width = Math.floor(parts[0].width / 2);
    const height = Math.max(...figures.map(f => Math.round(f.height * width / f.width)));
    const layers = await Promise.all(figures.map(async (f, i) => ({
      input: await sharp(f.input).resize(width).png().toBuffer(), left: i * width, top: 0,
    })));
    parts.push({ input: await blank(width * 2, height).composite(layers).png().toBuffer(), width: width * 2, height });
  }
  const width = Math.max(...parts.map(p => p.width)) + 24;
  let height = 12;
  const layers = parts.map(p => {
    const top = height;
    height += p.height + 12;
    const center = (index === 8 && p === parts[1]) || (index === 10 && originalNumber === 3 && p === parts.at(-1));
    return { input: p.input, top, left: center ? Math.round((width - p.width) / 2) : 12 };
  });
  const bytes = await blank(width, height).composite(layers).jpeg({ quality: 95 }).toBuffer();
  await writeFile(join(root, 'questions', id + '.jpg'), bytes);
  const sourcePages = [...new Set(regions.map(r => r[0]))];
  source.questionCount++;
  questions.push({
    id, duplicateKey: id, originalNumber, sourceId: source.id, sourceIds: [source.id],
    sourceTitle: source.title + (index === 9 ? ' (problemas 1 y 2 vinculados)' : ''),
    term, page: sourcePages[0], sourcePages, status: 'reviewed', localSource: source.fileName,
    assetPath: 'question-bank/pi524-final/v1/' + id + '.jpg', sha256: hash(bytes), width, height,
    printWidth: Math.round(Math.max(...regions.map(([, x, , right]) => right - x)) * 595.28 / 700),
    containsAnnotations: index === 9 || (index === 10 && originalNumber !== 4),
    rectangles: regions.map(r => [index, ...r]),
  });
}
function blank(width, height) {
  return sharp({ create: { width, height, channels: 3, background: 'white' } });
}
const bank = {
  version: 1, courseId: '9124306b-6d79-4de2-b66b-fd35b325bb62', courseCode: 'PI524',
  courseName: 'Métodos Numéricos para Ingeniería Química', examType: 'final',
  examCount: new Set(questions.map(q => q.term)).size, questions, sources,
};
await writeFile(path, JSON.stringify(bank, null, 2) + '\n');
console.log(questions.length, 'preguntas de', bank.examCount, 'ciclos');
