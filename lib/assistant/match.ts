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
  'agregar agrego elegir elijo seleccionar selecciono', 'intercambiar intercambio',
  'examen examenes', 'curso cursos', 'contribucion contribuciones',
  'plancha planchas', 'resena resenas', 'horario horarios', 'profesor profesores docente docentes',
  'evidencia evidencias', 'yape yapes', 'celular movil telefono', '2 dos', '3 tres',
];
const canonical = new Map<string, string>();
for (const group of forms) {
  const words = group.split(' ');
  for (const word of words) canonical.set(word, words[0]);
}
function tokens(text: string) {
  return new Set(phrase(text).split(' ').filter(word => word && !filler.has(word)).map(word => canonical.get(word) ?? word));
}

export function findAnswer(input: string, entries: Entry[]) {
  const key = phrase(input);
  const query = tokens(input);
  const ranked = entries.filter(item => item.enabled).map(entry => {
    let score = 0;
    for (const text of [entry.question, ...entry.aliases]) {
      if (key && key === phrase(text)) {
        score = 2;
        break;
      }
      const words = tokens(text);
      const common = [...words].filter(word => query.has(word)).length;
      if (!common) continue;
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
