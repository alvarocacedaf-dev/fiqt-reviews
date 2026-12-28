import { normalizeSearchText } from '@/lib/search';
import type { Entry } from './knowledge';

export function phrase(input: string) {
  return normalizeSearchText(input).replace(/[^a-z0-9]+/g, ' ').trim();
}

const filler = new Set('a al como cual cuando cuanto cuanta cuantos cuantas de del donde el en es esta esto hay hola la las lo los me mi mis necesito para por puedo que quiero se un una unas unos y yo favor saber podria puedes'.split(' '));
const forms = [
  'verificar verifico verifican verificamos', 'subir subo subirlo enviar envio mando mandar',
  'descargar descargo bajo bajar', 'guardar guardo guardarlo',
  'armar armo hacer hago crear creo', 'generar genera genero generador',
  'ver veo consultar consulto leer leo encontrar encuentro buscar busco',
  'desbloquear desbloqueo habilito habilitar', 'recuperar recupero recobrar',
  'cambiar cambio modificar modifico', 'archivo archivos', 'imagen imagenes',
  'aceptar acepta aceptan admite admiten', 'clave contrasena',
  'agregar agrego elegir elijo seleccionar selecciono', 'intercambiar intercambio',
  'quitar quito eliminar elimino retirar retiro sacar saco borrar borro desmarcar desmarco',
  'examen examenes', 'curso cursos', 'contribucion contribuciones',
  'plancha planchas', 'resena resenas', 'horario horarios', 'profesor profesores docente docentes',
  'evidencia evidencias', 'yape yapes', 'celular movil telefono', '1 uno i', '2 dos ii', '3 tres iii',
  'credito creditos', 'ciclo ciclos',
  'parcial parciales', 'final finales', 'susti sustitutorio sustitutorios sustis',
  'practica practicas', 'solucionario solucionarios', 'prueba pruebas',
];
const canonical = new Map<string, string>();
for (const group of forms) {
  const words = group.split(' ');
  for (const word of words) canonical.set(word, words[0]);
}
function tokens(text: string) {
  return new Set(phrase(text).split(' ').filter(word => word && !filler.has(word)).map(word => canonical.get(word) ?? word));
}

// The editor replaces an entry when it changes. Reuse its phrases across chat turns and previews.
const prepared = new WeakMap<Entry, { normalized: string; words: Set<string> }[]>();
function prompts(entry: Entry) {
  let result = prepared.get(entry);
  if (!result) {
    result = [entry.question, ...entry.aliases].map(text => ({ normalized: phrase(text), words: tokens(text) }));
    prepared.set(entry, result);
  }
  return result;
}

// A loaded knowledge snapshot is immutable. A new snapshot gets a new index.
type SearchIndex = {
  exact: Map<string, Entry | null>;
  byWord: Map<string, Set<Entry>>;
};
const indexes = new WeakMap<Entry[], SearchIndex>();
function indexFor(entries: Entry[]) {
  const cached = indexes.get(entries);
  if (cached) return cached;
  const index = new Map<string, Entry | null>();
  const byWord = new Map<string, Set<Entry>>();
  for (const entry of entries) {
    if (!entry.enabled) continue;
    for (const {normalized, words} of prompts(entry)) {
      // Colliding owner and bundled variants still go through clarification.
      const previous = index.get(normalized);
      index.set(normalized, previous === undefined || previous === entry ? entry : null);
      for (const word of words) {
        const bucket = byWord.get(word) ?? new Set<Entry>();
        bucket.add(entry);
        byWord.set(word, bucket);
      }
    }
  }
  const result = { exact: index, byWord };
  indexes.set(entries, result);
  return result;
}

const libraryWords = new Set(['plancha', 'parcial', 'final', 'susti', 'practica', 'pc', 'examen', 'prueba', 'zip', 'solucionario']);
const qualifiers = new Set(['descargar', 'ver', 'conseguir', 'consigo', 'anteriores', 'pasados', 'pasadas', 'antiguos', 'antiguas', 'calificadas', 'calificada']);

// Match a named course before comparing long, similar folder descriptions.
function libraryMatch(query: Set<string>, index: SearchIndex['exact']) {
  const subject: string[] = [];
  let looksLikeFolder = false;
  for (const word of query) {
    if (libraryWords.has(word)) looksLikeFolder = true;
    else if (!qualifiers.has(word)) subject.push(word);
  }
  if (!looksLikeFolder || !subject.length) return;
  const name = subject.join(' ');
  const roman = name.replace(/ [123]$/, n => ' ' + 'i'.repeat(Number(n)));
  for (const variant of [name, roman]) {
    const folder = index.get('planchas de ' + variant);
    if (folder?.id.startsWith('worksheets-') || folder?.id.startsWith('library-')) return folder;
  }
}

export function findAnswer(input: string, entries: Entry[]) {
  const original = phrase(input);
  const { exact: index, byWord } = indexFor(entries);
  const key = original.replace(/^(?:hola )?rigoberto | rigoberto$/g, '')
    .replace(/\b([a-z]{2,3}) (\d{2,3})\b/g, (whole, prefix, digits) =>
      index.has(prefix + digits) ? prefix + digits : whole);
  const exact = index.has(original) ? index.get(original) : index.get(key);
  if (exact) return { answer: exact, suggestions: [] as Entry[] };
  if (!index.has(original) && !index.has(key)) {
    // A conversational preamble can include unrelated numbers and words like “más”.
    // Only use a documented count for an explicitly identified course.
    const labCount = /\b(?:cuantos?|cuantas?|cantidad de|numero de) (?:practicas? de |sesiones? de |experiencias? de )?(?:laboratorios?|labos?|labs?)\b/.test(key);
    if (labCount) {
      const organicOne = /\b(?:qu ?328|(?:quimica organica|organica|orga|qo) ?(?:i|1|uno))\b/.test(key);
      const organicTwo = /\b(?:qu ?338|(?:quimica organica|organica|orga|qo) ?(?:ii|2|dos))\b/.test(key);
      const count = organicOne && !organicTwo
        ? entries.find(entry => entry.enabled && entry.id === 'lab-count-qu328') : null;
      if (count) return {answer: count, suggestions: [] as Entry[]};
      const suggestions = entries.filter(entry => entry.enabled && entry.id.startsWith('course-') &&
        (' ' + key + ' ').includes(' ' + entry.id.slice(7).toLowerCase() + ' '));
      const second = index.get('qu338');
      if (organicTwo && !suggestions.length && second?.id === 'course-QU338') suggestions.push(second);
      return {answer: null, suggestions};
    }
    const subject = key.match(/^(?:hola )?(?:me puedes decir |quiero saber |dime )?(?:de que (?:trata|va|se trata)|en que consiste|que (?:se ve|se estudia|se aprende|voy a aprender|aprendo|veremos|temas (?:hay|se ven|incluye|abarca|tiene|entran|cubre))(?: en| de)?|(?:resumen|temas|temario|contenido|sumilla|silabo)(?: del? silabo)?(?: del?)?|resumeme el silabo de) (?:(?:el |la )?(?:curso|asignatura) de )?(.+)$/)?.[1];
    if (subject) {
      const course = index.get(subject) ?? index.get(subject.replace(/ (iii|ii|i)$/, (_, n: string) => ' ' + n.length));
      if (course?.id.startsWith('course-')) return {answer: course, suggestions: [] as Entry[]};
      const options = [...new Set(['1','2','3','i','ii','iii'].map(level => index.get(subject + ' ' + level))
        .filter((item): item is Entry => !!item?.id.startsWith('course-')))];
      if (options.length > 1) return {answer: null, suggestions: options};
    }
    const topic = key.replace(/^(?:hola )?(?:que (?:es|son|significa)|explicame|como funciona|para que sirve) (?:el |la |los |las |un |una )?/, '');
    const definition = topic === 'cantidad de movimiento' && topic !== key ? index.get('momento lineal') : index.get(topic);
    if (definition?.id.startsWith('math-') || definition?.id.startsWith('phys-')) return { answer: definition, suggestions: [] as Entry[] };
    const simple = key.replace(/^(?:hola |por favor |me das |dame |un )+/, '')
      .replace(/^(ejemplo|ejercicio|problema)(?: resuelto)? (?:de la|del|sobre la|sobre el|sobre|de) /, 'ejemplo de ');
    const physics = index.get(simple);
    if (physics?.id.startsWith('phys-')) return {answer: physics, suggestions: [] as Entry[]};
  }
  // A subject without its level should offer the matching courses before guessing.
  if (key && !index.has(key)) {
    const levels = new Set<Entry>();
    for (const suffix of ['i', 'ii', 'iii', '1', '2', '3']) {
      const item = index.get(key + ' ' + suffix);
      if (item?.id.startsWith('course-')) levels.add(item);
    }
    if (levels.size > 1) return { answer: null, suggestions: [...levels] };
  }
  const query = tokens(key);
  if (!index.has(original) && !index.has(key)) {
    const folder = libraryMatch(query, index);
    if (folder) return { answer: folder, suggestions: [] as Entry[] };
  }
  const numbers = [...query].filter(word => /^\d+$/.test(word));
  const candidates = new Set<Entry>();
  for (const word of query) byWord.get(word)?.forEach(item => candidates.add(item));
  const ranked = [...candidates].map(entry => {
    let score = 0;
    const catalog = /^(course|section|worksheets|library)-/.test(entry.id);
    for (const {normalized, words} of prompts(entry)) {
      if (original && original === normalized) {
        score = 3;
        break;
      }
      if (key && key === normalized) {
        score = 2;
        continue;
      }
      if (catalog && numbers.some(n => !words.has(n))) continue;
      let common = 0;
      for (const word of words) if (query.has(word)) common++;
      if (!common || (common === 1 && query.size > 1)) continue;
      // A single shared word in a longer question can suggest a topic, never decide it.
      const similarity = 2 * common / (words.size + query.size);
      const confident = common >= 2 && common / query.size >= 0.65;
      score = Math.max(score, confident ? similarity : Math.min(similarity, 0.59));
    }
    return {entry, score};
  }).filter(item => item.score >= 0.3).sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const answer = best && best.score >= 0.74 && best.score - (ranked[1]?.score ?? 0) >= 0.08 ? best.entry : null;
  const suggestions = answer ? [] : ranked.slice(0, 3).map(item => item.entry);
  return { answer, suggestions };
}

export function conflicts(entry: Entry, entries: Entry[]) {
  const keys = new Set([entry.question, ...entry.aliases].map(phrase));
  return entries.find(other => other.id !== entry.id && other.enabled &&
    [other.question, ...other.aliases].some(text => keys.has(phrase(text))));
}
